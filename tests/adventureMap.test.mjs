import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tmpdir } from "node:os";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import {
  MAP_CAR_STEP, MAP_HEIGHT, MAP_TUNNELS, mapDistance, mapLevels, mapLine, mapStops,
} from "../src/adventure/mapGeometry.ts";
import { studyTopics } from "../backend/src/adventure/topics.ts";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let JourneyPoster;
let MapArt;
let StopPostcard;
let CarriageInterior;
let stations;

test.before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(tmpdir(), "viendu-poster-tests", "map"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ JourneyPoster } = await vite.ssrLoadModule("/src/adventure/JourneyPoster.tsx"));
  ({ MapArt, StopPostcard } = await vite.ssrLoadModule("/src/adventure/MapArt.tsx"));
  ({ CarriageInterior } = await vite.ssrLoadModule("/src/adventure/CarriageInterior.tsx"));
  ({ stations } = await vite.ssrLoadModule("/src/adventure/adventureFormat.ts"));
});

test.after(async () => {
  await vite?.close();
});

const poster = (journey, props = {}) => renderToStaticMarkup(React.createElement(JourneyPoster, {
  journey: { branch: "mountain", station: 0, remaining: 0, threshold: 1800, ...journey },
  carriages: [{ id: "guest", name: "Toa Mây", color: "#398575" }],
  ownId: "guest",
  ...props,
}));
const cabin = (props) => renderToStaticMarkup(React.createElement(CarriageInterior, { art: "art", ...props }));

test("each level of the line is continuous and stays on the map between its tunnels", () => {
  assert.equal(mapLevels.length, 3);
  for (const { start, length } of mapLevels) {
    let previous = mapLine.position(start);
    for (let distance = start + 2; distance <= start + length; distance += 2) {
      const point = mapLine.position(distance);
      assert.ok(Math.hypot(point.x - previous.x, point.y - previous.y) < 2.1, `no jump at ${distance}`);
      assert.ok(point.y > 20 && point.y < MAP_HEIGHT - 20 && !point.inTunnel);
      previous = point;
    }
  }
  assert.deepEqual(mapLine.position(-50), mapLine.position(0));
  assert.deepEqual(mapLine.position(Infinity), mapLine.position(0), "a broken distance never throws the train off the map");
});

test("tunnels join the levels: in at one mouth, out of the one above it, the other way round", () => {
  for (const level of [0, 1]) {
    const end = mapLevels[level].start + mapLevels[level].length;
    const inside = mapLine.position(end + 5);
    const out = mapLine.position(mapLevels[level + 1].start);
    const mouth = level === 0 ? MAP_TUNNELS.right : MAP_TUNNELS.left;
    assert.ok(inside.inTunnel);
    assert.ok((inside.x - mouth) * inside.direction > 0, "past the mouth the train is inside the mountain");
    assert.ok(Math.abs(out.x - mouth) < 1e-6 && out.direction === -inside.direction && out.y < inside.y);
  }
});

test("the five stops lie on the line in travel order, with room for six carriages at the first", () => {
  assert.equal(mapStops.length, 5);
  mapStops.forEach((stop, i) => {
    const point = mapLine.position(stop.distance);
    assert.ok(Math.abs(point.x - stop.x) < 1e-6 && Math.abs(point.y - stop.y) < 1e-6, `stop ${i + 1} sits on the rail`);
    if (i) assert.ok(stop.distance > mapStops[i - 1].distance);
  });
  assert.ok(mapStops[0].distance >= 6 * MAP_CAR_STEP);
  assert.ok(mapStops[4].distance < mapLine.total);
});

test("progress moves the train between stops and clamps at both ends", () => {
  assert.equal(mapDistance(0, 0), mapStops[0].distance);
  assert.equal(mapDistance(1, 0.5), (mapStops[1].distance + mapStops[2].distance) / 2);
  assert.equal(mapDistance(1, 7), mapStops[2].distance);
  assert.equal(mapDistance(4, 1), mapStops[4].distance);
});

test("the poster names only the stops already reached", () => {
  for (let station = 0; station < 5; station += 1) {
    const html = poster({ station });
    stations.forEach((name, i) => assert.equal(html.includes(name), i <= station, `${name} at stop ${station + 1}`));
    assert.equal(html.match(/class="journey-poster__stop-ahead"/gu)?.length ?? 0, 4 - station);
  }
});

test("colour follows the train level by level and covers everything at the end", () => {
  const painted = (html) => [...html.matchAll(/<rect class="journey-poster__colour" x="([-\d.]+)" y="[-\d.]+" width="([\d.]+)"/gu)]
    .map((match) => ({ from: Number(match[1]), to: Number(match[1]) + Number(match[2]) }));
  const [start] = painted(poster({}));
  const [halfway] = painted(poster({ remaining: 900 }));
  assert.ok(start.to > mapStops[0].x && halfway.to > start.to, "the coloured stretch grows and leads the engine");
  const forest = painted(poster({ station: 2 }));
  assert.equal(forest.length, 2);
  assert.ok(forest[0].from <= 0 && forest[0].to >= 1200, "a finished level is coloured from edge to edge");
  assert.ok(forest[1].from < mapStops[2].x && forest[1].from > 0 && forest[1].to >= 1200, "the way back is painted from the right");
  const html = poster({});
  const art = html.match(/class="journey-poster__pencil"[^>]*><use href="#([^"]+)">/u)?.[1];
  assert.ok(art && html.includes(`-coloured)"><use href="#${art}">`), "pencil and picture are the same drawing");
  const done = poster({ station: 4 });
  assert.doesNotMatch(done, /journey-poster__colour"/u);
  assert.match(done, /cả tấm bản đồ đã được tô màu/u);
});

test("the mountain is drawn over the train only while it is at a tunnel", () => {
  assert.doesNotMatch(poster({ station: 2 }), /<g mask="url\(#[^)]+-inside\)"/u);
  assert.match(poster({ station: 1, remaining: 600 }), /<g mask="url\(#[^)]+-inside\)"/u);
});

test("lettering on the train reads the right way round in both directions", () => {
  assert.doesNotMatch(poster({}), /class="train-plate"[^>]*scale\(-1 1\)/u);
  assert.equal(poster({ station: 2 }).match(/class="train-plate"[^>]*scale\(-1 1\)/gu)?.length, 2);
});

test("the coast and the mountains are different country on the same line", () => {
  const coast = poster({ branch: "coast" });
  const mountain = poster({});
  assert.match(coast, /class="map-coast"/u);
  assert.match(coast, /Tuyến ven biển/u);
  assert.doesNotMatch(mountain, /class="map-coast"/u);
  assert.match(mountain, /class="map-mountain"/u);
});

test("map controls and carriages are labelled, keyboard-reachable buttons", () => {
  const html = poster({}, { carriages: [
    { id: "guest", name: "Toa Mây", color: "#398575" },
    { id: "friend", name: "Toa Gió", color: "#d98b55" },
  ] });
  for (const label of ["Thu nhỏ bản đồ", "Phóng to bản đồ"]) assert.match(html, new RegExp(`aria-label="${label}"`, "u"));
  assert.match(html, /role="button" tabindex="0" aria-label="Toa 1: Toa Mây, của bạn" aria-pressed="true"/u);
  assert.match(html, /role="button" tabindex="0" aria-label="Toa 2: Toa Gió" aria-pressed="false"/u);
  assert.match(html, /<progress[^>]*aria-valuetext="1 trên 5 ga đã tới, 0 phần trăm tới ga kế tiếp"/u);
});

test("postcards are cut from the poster and stay paper until the stop is reached", () => {
  assert.match(renderToStaticMarkup(React.createElement(MapArt, { id: "art" })), /^<g id="art">/u);
  const card = (painted) => renderToStaticMarkup(React.createElement(StopPostcard, { art: "art", stop: 2, painted }));
  assert.match(card(true), /class="stop-postcard" viewBox/u);
  assert.match(card(false), /class="stop-postcard stop-postcard--paper"/u);
  assert.match(card(true), /<use href="#art">/u);
});

test("the cabin shows the learner's colour, their decor and one postcard a stop", () => {
  const html = cabin({ color: "#b97186", decor: "books", station: 2 });
  assert.match(html, /fill="#b97186"/u);
  assert.equal(html.match(/<use href="#art">/gu)?.length, 3);
  assert.equal(html.match(/cabin-card--empty/gu)?.length, 2);
  assert.match(html, /3 trên 5 bưu thiếp/u);
  const decor = (name) => cabin({ decor: name }).match(/<g class="cabin-decor">.{400}/su)?.[0];
  assert.equal(new Set(["plant", "books", "stars"].map(decor)).size, 3);
});

test("every study topic has unique valid metadata", () => {
  assert.equal(studyTopics.length, 12);
  assert.equal(new Set(studyTopics.map((t) => t.id)).size, 12);
  for (const topic of studyTopics) {
    assert.match(topic.id, /^[a-z0-9-]+$/);
    assert.ok(topic.name.trim());
    assert.ok(topic.icon.trim());
  }
});
