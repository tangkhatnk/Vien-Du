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
const storageWith = (...keys) => () => ({ length: keys.length, key: (index) => keys[index] ?? null });

test("a first-time web visitor sees the landing page", () => {
  assert.equal(shouldShowLanding(web, storageWith()), true);
  assert.equal(shouldShowLanding(web, storageWith("viendu-theme")), true);
});

test("a saved journey on the device opens the app directly", () => {
  assert.equal(shouldShowLanding(web, storageWith("viendu-theme", "train-adventure:v1:guest")), false);
  assert.equal(shouldShowLanding(web, storageWith("train-adventure:v1:user-42")), false);
});

test("a shared link into the app skips the landing page", () => {
  assert.equal(shouldShowLanding({ ...web, search: "?view=journal" }, storageWith()), false);
  assert.equal(shouldShowLanding({ ...web, search: "?ref=class" }, storageWith()), false);
  assert.equal(shouldShowLanding({ ...web, pathname: "/report" }, storageWith()), false);
});

test("the Windows app opens the app directly", () => {
  assert.equal(shouldShowLanding({ protocol: "viendu:", pathname: "/", search: "" }, storageWith()), false);
});

test("storage the browser refuses to open keeps the app as the start page", () => {
  assert.equal(shouldShowLanding(web, () => { throw new Error("SecurityError"); }), false);
});

test("the landing page names the product once and names only the first station", () => {
  const html = renderToStaticMarkup(React.createElement(ThemeProvider, null,
    React.createElement(LandingPage, { onEnter: () => {} })));
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.match(html, /Ga Khởi đầu/);
  assert.doesNotMatch(html, /Đồng cỏ Gió|Thành phố Bình minh/);
  assert.equal(html.match(/href="https:\/\/commons\.wikimedia\.org\//g)?.length, 4);
  for (const alt of html.matchAll(/<img\b[^>]*\balt="([^"]*)"/g)) assert.ok(alt[1].length > 10);
});
