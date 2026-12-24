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

const renderLanding = () => renderToStaticMarkup(React.createElement(ThemeProvider, null,
  React.createElement(LandingPage, { onEnter: () => {} })));

test("the landing page says what the product is and names only the first station", () => {
  const html = renderLanding();
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.match(html, /<h1 id="landing-title">App học tập trung cho học sinh<\/h1>/);
  assert.match(html, /Ga Khởi đầu/);
  assert.doesNotMatch(html, /Đồng cỏ Gió|Rừng Sương mù|Đèo Ánh sao|Thành phố Bình minh/);
});

test("the landing page wears the app's bar and shows the app's real screens", () => {
  const html = renderLanding();
  assert.match(html, /<header class="topbar journey-surface">/);
  for (const screen of ["boarding-ticket", "quiet-focus-canvas__stage", "flip-clock", "overhead-map"]) {
    assert.match(html, new RegExp(`class="[^"]*${screen}`), `${screen} is the app's own component`);
  }
  assert.equal(html.match(/<button type="button" class="primary">Bắt đầu học<\/button>/g)?.length, 2);
});

test("every app screen on the landing page is a picture, out of the tab order", () => {
  const html = renderLanding();
  for (const frame of ["journey-hero__scene", "landing-ticket", "landing-stage quiet-focus-canvas__stage", "landing-review", "landing-map"]) {
    assert.match(html, new RegExp(`<div class="${frame}" inert="">`), `${frame} is inert`);
  }
});

test("every section link on the landing page lands on a section", () => {
  const html = renderLanding();
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.ok(targets.length >= 9);
  for (const id of targets) assert.ok(html.includes(`id="${id}"`), `#${id} exists`);
});
