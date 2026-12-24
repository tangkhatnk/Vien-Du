import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tmpdir } from "node:os";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let MapScenery;
let OverheadStationFootprint;
let JourneyScenery;
let JourneyBackdrop;
let StationHalt;

test.before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(tmpdir(), "viendu-v4-scenery-tests", "map"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ MapScenery, OverheadStationFootprint } = await vite.ssrLoadModule("/src/adventure/mapScenery.tsx"));
  ({ JourneyScenery, JourneyBackdrop, StationHalt } = await vite.ssrLoadModule("/src/adventure/JourneyScenery.tsx"));
});

test.after(async () => {
  await vite?.close();
});

const render = (component, props = {}) => renderToStaticMarkup(React.createElement(component, props));

test("the countryside is drawn once and reused at all three periodic offsets", () => {
  for (const coast of [false, true]) {
    const markup = render(JourneyScenery, { coast });
    const tileId = markup.match(/<g id="([^"]+)" class="scenery-tile-source">/u)?.[1];
    assert.ok(tileId, "one reusable tile definition is rendered");
    const instances = [...markup.matchAll(/<g data-scenery-tile="(-?\d+)" transform="translate\((-?\d+) 0\)"><use href="#([^"]+)"><\/use><\/g>/gu)];
    assert.deepEqual(instances.map((match) => [Number(match[1]), Number(match[2]), match[3]]), [
      [-900, -900, tileId],
      [0, 0, tileId],
      [900, 900, tileId],
    ]);
    assert.equal(markup.match(/class="scenery-land-tile"/gu)?.length, 1, "only one copy of the geometry is in the DOM");
    assert.equal(markup.includes('class="scenery-coast"'), coast, "the tile follows the chosen branch");
    assert.equal(markup.includes('class="scenery-inland"'), !coast);
  }
});

test("two scenes on one page never share tile or gradient ids", () => {
  const markup = renderToStaticMarkup(React.createElement("svg", {},
    React.createElement(JourneyScenery),
    React.createElement(JourneyScenery, { coast: true }),
    React.createElement(JourneyBackdrop),
    React.createElement(JourneyBackdrop, { coast: true }),
  ));
  const ids = [...markup.matchAll(/ id="([^"]+)"/gu)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  const references = [...markup.matchAll(/(?:href="#|url\(#)([^")]+)/gu)].map((match) => match[1]);
  assert.ok(references.length >= 12 && references.every((reference) => ids.includes(reference)), "every reference resolves");
});

test("land strips meet at the tile seam at the same height", () => {
  for (const coast of [false, true]) {
    const markup = render(JourneyScenery, { coast });
    for (const name of coast ? ["scenery-beach", "scenery-verge"] : ["scenery-field-strip", "scenery-verge"]) {
      const d = markup.match(new RegExp(`class="${name}" d="([^"]+)"`, "u"))?.[1] ?? "";
      const [, left] = d.match(/^M0 (\d+)/u) ?? [];
      const [, right] = d.match(/ 900 (\d+)V/u) ?? [];
      assert.ok(left && left === right, `${name} starts at ${left} and ends at ${right}`);
    }
  }
});

test("a halt names itself in front of the line, where neither the train nor the clock covers it", () => {
  const markup = render(StationHalt, { kind: "rest", title: "TRẠM NGHỈ", detail: "1/4" });
  assert.match(markup, /class="station-halt station-halt--rest"/u);
  const titleY = Number(markup.match(/class="station-halt__title" y="(\d+)"/u)?.[1]);
  assert.ok(titleY > 300 + 12 && titleY < 380, "the sign sits below the rail and above the edge of the frame");
  assert.match(markup, />TRẠM NGHỈ<.*>1\/4</u);
});

test("the route map keeps its overhead gardens and station platforms", () => {
  const overview = render(MapScenery);
  const station = render(OverheadStationFootprint, { x: 450, y: 269 });
  for (const part of ["overhead-tree-cluster", "overhead-garden", "overhead-crop-row", "overhead-fence"]) assert.ok(overview.includes(part), part);
  for (const part of ["station-platform", "station-roof", "station-bench", "station-tactile"]) assert.ok(station.includes(`class="${part}"`), part);
});
