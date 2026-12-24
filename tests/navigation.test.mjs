import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { canonicalStudyView, followBackToLanding, replaceBrowserView } from "../src/adventure/navigation.ts";

test("legacy group and lesson routes resolve without overriding an incomplete first-use guide", () => {
  assert.equal(canonicalStudyView("group", { active: false, firstUseNeedsWorkspace: false }), "library");
  assert.equal(canonicalStudyView("lesson", { active: true, firstUseNeedsWorkspace: false }), "focus");
  assert.equal(canonicalStudyView("lesson", { active: false, firstUseNeedsWorkspace: false }), "station");
  assert.equal(canonicalStudyView("ticket", { active: true, firstUseNeedsWorkspace: false }), "focus");
  assert.equal(canonicalStudyView("ticket", { active: false, firstUseNeedsWorkspace: false }), "station");
  assert.equal(canonicalStudyView("group", { active: false, firstUseNeedsWorkspace: true }), "station");
  assert.equal(canonicalStudyView("unrecognized", { active: false, firstUseNeedsWorkspace: false }), "station");
});

test("automatic route correction replaces only the view while preserving unrelated URL state", () => {
  const previousWindow = globalThis.window;
  const previousPopStateEvent = globalThis.PopStateEvent;
  const calls = [];
  const windowState = {
    location: new URL("http://localhost:5173/?view=group&theme=dark#journal"),
    history: {
      pushState() { calls.push("push"); },
      replaceState(_state, _title, url) {
        calls.push("replace");
        windowState.location = new URL(String(url));
      },
    },
    dispatchEvent(event) { calls.push(event.type); return true; },
  };
  globalThis.window = windowState;
  globalThis.PopStateEvent = class { constructor(type) { this.type = type; } };
  try {
    replaceBrowserView("library");
    assert.deepEqual(calls, ["replace", "popstate"]);
    assert.equal(windowState.location.searchParams.get("view"), "library");
    assert.equal(windowState.location.searchParams.get("theme"), "dark");
    assert.equal(windowState.location.hash, "#journal");
  } finally {
    globalThis.window = previousWindow;
    globalThis.PopStateEvent = previousPopStateEvent;
  }
});

test("Back to the site root opens the landing page unless a trip is running", () => {
  const previousWindow = globalThis.window;
  const previousPopStateEvent = globalThis.PopStateEvent;
  globalThis.PopStateEvent = class { constructor(type) { this.type = type; } };
  const back = (href, tripRunning) => {
    let reloads = 0;
    const location = Object.assign(new URL(href), { reload() { reloads++; } });
    globalThis.window = {
      location,
      history: { replaceState(_state, _title, url) { location.href = String(url); } },
      dispatchEvent() { return true; },
    };
    followBackToLanding(tripRunning);
    return { reloads, search: location.search };
  };
  try {
    assert.deepEqual(back("https://viendu.test/", false), { reloads: 1, search: "" });
    assert.deepEqual(back("https://viendu.test/", true), { reloads: 0, search: "?view=station" });
    assert.deepEqual(back("https://viendu.test/?view=journal", false), { reloads: 0, search: "?view=journal" });
  } finally {
    globalThis.window = previousWindow;
    globalThis.PopStateEvent = previousPopStateEvent;
  }
});

test("navigation into or out of the focus view never runs as a view transition", async () => {
  const app = await readFile(new URL("../src/adventure/AdventureApp.tsx", import.meta.url), "utf8");
  // Distraction tracking and the fullscreen request need the focus view to switch at once.
  assert.match(app, /const nextView = canonicalStudyView\(next,[\s\S]*?setView\(next, \{ animate: view !== "focus" && nextView !== "focus" \}\)/u);
});

test("scroll reveal stays off in the focus view and under reduced motion", async () => {
  const app = await readFile(new URL("../src/adventure/AdventureApp.tsx", import.meta.url), "utf8");
  const reveal = await readFile(new URL("../src/adventure/scrollReveal.ts", import.meta.url), "utf8");
  // Focus content must never wait on a scroll animation to become visible.
  assert.match(app, /useScrollReveal\(mainRef, view, view !== "focus"\)/u);
  assert.match(reveal, /if \(window\.matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches\) return;/u);
});
