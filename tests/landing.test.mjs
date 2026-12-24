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
  for (const screen of ["boarding-ticket", "quiet-focus-canvas__stage", "flip-clock", "journey-poster"]) {
    assert.match(html, new RegExp(`class="[^"]*${screen}`), `${screen} is the app's own component`);
  }
  assert.equal(html.match(/<button type="button" class="primary">Bắt đầu học<\/button>/g)?.length, 2);
});

test("every app screen on the landing page is a picture, out of the tab order", () => {
  const html = renderLanding();
  for (const frame of ["ride__scene", "landing-ticket ride__card", "landing-stage quiet-focus-canvas__stage ride__card", "landing-review ride__card", "landing-map ride__card"]) {
    assert.match(html, new RegExp(`<div class="${frame}" inert="">`), `${frame} is inert`);
  }
});

test("every section link on the landing page lands on a section", () => {
  const html = renderLanding();
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.ok(targets.length >= 9);
  for (const id of targets) assert.ok(html.includes(`id="${id}"`), `#${id} exists`);
});

test("the plain page holds every section before any script runs", () => {
  const html = renderLanding();
  assert.doesNotMatch(html, /landing--ride/, "the ride is an enhancement added in the browser");
  assert.doesNotMatch(html, /opacity:\s*0/, "nothing starts hidden in the markup");
});

test("each stop of the ride is a section with its own name board", async () => {
  const { RIDE_STOPS } = await vite.ssrLoadModule("/src/landing/rideModel.ts");
  const html = renderLanding();
  for (const [index, stop] of RIDE_STOPS.entries()) {
    assert.ok(html.includes(`<section class="landing-section`) && html.includes(`id="${stop.id}"`), `#${stop.id} is a section`);
    assert.ok(html.includes(stop.sign) && html.includes(`Trạm ${index + 1}/${RIDE_STOPS.length}`), `${stop.sign} has a board`);
  }
});

test("the ride keeps terrain under the train and rolls the wheels without slipping", async () => {
  const { rideFrame, RIDE_STOP_GAP, RIDE_STOPS } = await vite.ssrLoadModule("/src/landing/rideModel.ts");
  for (let distance = 0; distance <= RIDE_STOP_GAP * RIDE_STOPS.length; distance += 37) {
    const { terrainOrigin } = rideFrame(distance);
    // Tiles cover origin - 900 to origin + 1800; the camera looks from distance to distance + 900.
    assert.ok(terrainOrigin <= distance && distance + 900 <= terrainOrigin + 1800, `terrain covers the view at ${distance}`);
  }
  assert.equal(Math.round(rideFrame(2 * Math.PI * 7).wheelDegrees), 360);
});

test("the ride is offered only with room for it and with motion allowed", async () => {
  const { RIDE_QUERY } = await vite.ssrLoadModule("/src/landing/useRide.ts");
  assert.match(RIDE_QUERY, /min-width: 1000px/);
  assert.match(RIDE_QUERY, /prefers-reduced-motion: no-preference/);
});
