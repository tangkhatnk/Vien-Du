import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const focusView = await readFile(new URL("../src/adventure/FocusSessionView.tsx", import.meta.url), "utf8");
let vite;
let FocusLegRail;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-focus-leg-rail-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ FocusLegRail } = await vite.ssrLoadModule("/src/adventure/FocusSessionView.tsx"));
});

after(async () => {
  await vite?.close();
});

const states = (props) => {
  const markup = renderToStaticMarkup(React.createElement(FocusLegRail, props));
  return [...markup.matchAll(/class="focus-leg-rail__(leg|stop)" data-state="(\w+)"/gu)]
    .map(([, part, state]) => `${part}:${state}`);
};

test("a session without scheduled breaks draws no rail", () => {
  assert.equal(renderToStaticMarkup(React.createElement(FocusLegRail, { legs: 1, leg: 0, resting: false })), "");
});

test("the rail lights finished legs and half-lights the leg in progress", () => {
  assert.deepEqual(states({ legs: 3, leg: 1, resting: false }), [
    "leg:done", "stop:passed", "leg:current", "stop:ahead", "leg:ahead",
  ]);
});

test("during a break the train waits at the stop after the finished leg", () => {
  assert.deepEqual(states({ legs: 3, leg: 0, resting: true }), [
    "leg:done", "stop:here", "leg:ahead", "stop:ahead", "leg:ahead",
  ]);
  assert.deepEqual(states({ legs: 3, leg: 1, resting: true }), [
    "leg:done", "stop:passed", "leg:done", "stop:here", "leg:ahead",
  ]);
});

test("the rail is decorative because the phase label states the same facts", () => {
  const markup = renderToStaticMarkup(React.createElement(FocusLegRail, { legs: 2, leg: 0, resting: false }));
  assert.match(markup, /^<div class="focus-leg-rail" aria-hidden="true">/u);
  assert.match(focusView, /className="focus-phase-label"[\s\S]{0,200}?<\/p>\s*\{rest\s*\?\s*<FocusLegRail legs=\{rest\.count \+ 1\} leg=\{rest\.index - 1\} resting \/>/u);
});

test("icon-only focus controls keep spoken names and the finish action keeps its words", () => {
  assert.match(focusView, /className="focus-icon-button"[\s\S]{0,200}?aria-label=\{studyFullscreen\.isFullscreen \? "Thoát toàn màn hình" : "Toàn màn hình"\}/u);
  assert.match(focusView, /className="focus-finish"[\s\S]{0,120}?<FlagIcon \/>Kết thúc và lưu buổi học/u);
});
