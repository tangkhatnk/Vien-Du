import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let shouldShowLanding;
let LandingPage;
let ThemeProvider;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-landing-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ shouldShowLanding } = await vite.ssrLoadModule("/src/landing/entry.ts"));
  ({ default: LandingPage } = await vite.ssrLoadModule("/src/landing/LandingPage.tsx"));
  ({ ThemeProvider } = await vite.ssrLoadModule("/src/adventure/theme.tsx"));
});

after(async () => {
  await vite?.close();
});

const web = { protocol: "https:", pathname: "/", search: "" };

test("the bare site root on the web is the landing page", () => {
  assert.equal(shouldShowLanding(web), true);
  assert.equal(shouldShowLanding({ ...web, protocol: "http:" }), true);
});

test("a shared link or an app route skips the landing page", () => {
  assert.equal(shouldShowLanding({ ...web, search: "?view=focus" }), false);
  assert.equal(shouldShowLanding({ ...web, search: "?ref=class" }), false);
  assert.equal(shouldShowLanding({ ...web, pathname: "/report" }), false);
});

test("the Windows app opens the app directly", () => {
  assert.equal(shouldShowLanding({ ...web, protocol: "viendu:" }), false);
});

test("the landing page names the product once and names only the first station", () => {
  const html = renderToStaticMarkup(React.createElement(ThemeProvider, null,
    React.createElement(LandingPage, { onEnter: () => {} })));
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.match(html, /Ga Khởi đầu/);
  assert.doesNotMatch(html, /Đồng cỏ Gió|Thành phố Bình minh/);
  assert.equal(html.match(/href="https:\/\/commons\.wikimedia\.org\//g)?.length, 3);
  for (const alt of html.matchAll(/<img\b[^>]*\balt="([^"]*)"/g)) assert.ok(alt[1].length > 10);
});

test("the landing page wears the app's bar, train scene and buttons", () => {
  const html = renderToStaticMarkup(React.createElement(ThemeProvider, null,
    React.createElement(LandingPage, { onEnter: () => {} })));
  assert.match(html, /<header class="topbar journey-surface">/);
  // The scene is a picture here, so its own buttons stay out of the tab order.
  assert.match(html, /<div class="journey-hero__scene" inert="">/);
  assert.equal(html.match(/<button type="button" class="primary">/g)?.length, 2);
});
