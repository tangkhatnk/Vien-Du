import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let AdventureTopbar;
let logoLeavesApp;
let ThemeProvider;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-adventure-topbar-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ AdventureTopbar, logoLeavesApp } = await vite.ssrLoadModule("/src/adventure/AdventureFrame.tsx"));
  ({ ThemeProvider } = await vite.ssrLoadModule("/src/adventure/theme.tsx"));
});

after(async () => {
  await vite?.close();
});

function render(props) {
  return renderToStaticMarkup(React.createElement(ThemeProvider, null, React.createElement(AdventureTopbar, {
    firstUseNeedsWorkspace: false,
    tripRunning: false,
    user: null,
    online: true,
    authOffline: false,
    needsLogin: false,
    go() {},
    ...props,
  })));
}

test("the topbar sits on night chrome and names the current station away from journey pages", () => {
  const html = render({ view: "journal", station: "Ga Khởi đầu" });

  assert.match(html, /<header class="topbar journey-surface">/u);
  assert.match(html, /class="topbar-station"[^>]*aria-label="Ga hiện tại: Ga Khởi đầu\. Mở bản đồ"/u);
  assert.match(html, /<span>Ga Khởi đầu<\/span>/u);
});

test("pages that already show the station, and the first-use guide, leave the chip out", () => {
  for (const view of ["station", "ticket", "map"])
    assert.doesNotMatch(render({ view, station: "Ga Khởi đầu" }), /topbar-station/u, view);
  assert.doesNotMatch(render({ view: "journal" }), /topbar-station/u);
});

test("the logo opens the landing page on the web but never cuts off a running trip", () => {
  assert.equal(logoLeavesApp({ protocol: "https:" }, false), true);
  assert.equal(logoLeavesApp({ protocol: "https:" }, true), false);
  assert.equal(logoLeavesApp({ protocol: "viendu:" }, false), false, "the Windows app has no landing page");
});

test("the logo stays a named, working link during the first-use guide", () => {
  const brand = render({ view: "station", firstUseNeedsWorkspace: true }).match(/<a class="brand"[^>]*>/u)?.[0];
  assert.equal(brand, '<a class="brand" href="/" aria-label="Viễn Du">');
});
