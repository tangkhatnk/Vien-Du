import assert from "node:assert/strict";
import test from "node:test";
import {
  sceneMotionForStudyElapsed,
  sceneNextStop,
  scenePeriodicOrigin,
  sceneWorldLayerOffsetPercent,
  sceneStationScreenX,
  sceneStationWorldX,
  sceneTrainLayout,
  sceneTrainLeftExtent,
  sceneTrainScale,
  sceneTravelRate,
  sceneViewBoxForZoom,
  sceneWorldSpeedForSchedule,
} from "../src/adventure/sceneMotion.ts";

test("the engine remains centered while the train fits every supported zoom", () => {
  assert.equal(sceneViewBoxForZoom(1.5), "150 70 600 280");

  for (let count = 1; count <= 6; count += 1) {
    const engineX = 450;
    const train = sceneTrainLayout(engineX);
    assert.equal(train.travelX, engineX);
    assert.equal(train.travelShift, 0);
    assert.equal(train.restShift, 0);
    assert.equal(train.arrivalShift, 0);

    for (const zoom of [1, 1.25, 1.5]) {
      const [left, , width] = sceneViewBoxForZoom(zoom).split(" ").map(Number);
      const scale = sceneTrainScale(count, engineX, left);
      const right = left + width;
      const leftExtent = sceneTrainLeftExtent(count);
      assert.equal((left + right) / 2, 450);
      assert.ok(engineX - leftExtent * scale >= left - 0.001);
      assert.ok(engineX + 74 <= right);
    }
  }
});

test("schedule chooses one shared world speed that keeps adjacent footprints apart", () => {
  assert.equal(sceneWorldSpeedForSchedule(120, [60]), 50 / 3);
  assert.equal(sceneWorldSpeedForSchedule(11, [5.5]), 40);
  assert.equal(sceneWorldSpeedForSchedule(11, [5.5, 5.5]), 40);
  assert.equal(sceneWorldSpeedForSchedule(0, []), 50 / 3);
});

test("start, rest, and terminal footprints share terrain displacement", () => {
  const speed = 50 / 3;
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.0001);

  assert.equal(sceneStationWorldX(0, speed), 450);
  near(sceneStationScreenX(0, 2, speed), 416.6666666667);

  // Thirty-six study seconds before the rest anchor, its station is 600 units ahead.
  assert.equal(sceneStationScreenX(60, 24, speed), 1050);
  near(sceneStationScreenX(60, 60, speed), 450);
  near(sceneStationScreenX(60, 61, speed), 433.3333333333);

  // The terminal uses the same world anchor and remains centered at the target.
  assert.equal(sceneStationScreenX(120, 84, speed), 1050);
  near(sceneStationScreenX(120, 120, speed), 450);
});

test("periodic terrain reindexes without reversing its shared camera movement", () => {
  const speed = 50 / 3;
  const beforeWrap = sceneMotionForStudyElapsed(53.99, speed);
  const afterWrap = sceneMotionForStudyElapsed(54.01, speed);

  assert.ok(Math.abs(beforeWrap.distance - 899.8333333333334) < 0.0001);
  assert.equal(beforeWrap.cameraOffset, -beforeWrap.distance);
  assert.equal(beforeWrap.periodicOrigin, 0);
  assert.ok(Math.abs(afterWrap.distance - 900.1666666666667) < 0.0001);
  assert.equal(afterWrap.cameraOffset, -afterWrap.distance);
  assert.equal(afterWrap.periodicOrigin, 900);

  const wrappedDelta = ((afterWrap.periodicOffset - beforeWrap.periodicOffset + 450) % 900 + 900) % 900 - 450;
  assert.ok(Math.abs(wrappedDelta + 0.3333333333333) < 0.0001);
});

test("compositor world offsets preserve world-unit travel at each zoom", () => {
  assert.equal(sceneWorldLayerOffsetPercent(-900, 900), -100);
  assert.equal(sceneWorldLayerOffsetPercent(-900, 600), -150);
  assert.equal(sceneWorldLayerOffsetPercent(0, 900), 0);
  assert.equal(sceneWorldLayerOffsetPercent(-900, 0), 0);
});

test("the land moves to its next tile before the running camera reaches the end of it", () => {
  const speed = 50 / 3;
  assert.equal(scenePeriodicOrigin(0, speed), 0);
  assert.equal(scenePeriodicOrigin(900 - speed * 2 - 1, speed), 0);
  assert.equal(scenePeriodicOrigin(900 - speed * 2, speed), 900);
  // Very short study legs run fast; the lead still leaves drawn land on both sides.
  for (const distance of [0, 449, 450, 899, 900, 1349]) {
    const offset = scenePeriodicOrigin(distance, 1100) - distance;
    assert.ok(offset <= 450 && offset >= -450, `${distance} -> ${offset}`);
  }
});

test("the camera runs to the next rest, then to the terminal", () => {
  assert.equal(sceneNextStop(0, 120, [40, 80]), 40);
  assert.equal(sceneNextStop(40, 120, [40, 80]), 80);
  assert.equal(sceneNextStop(80, 120, [40, 80]), 120);
  assert.equal(sceneNextStop(120, 120, [40, 80]), 120);
});

test("the camera eases back to the study clock and restarts only after a real jump", () => {
  assert.equal(sceneTravelRate(10, 10.03), 1);
  assert.ok(Math.abs(sceneTravelRate(10, 10.5) - 1.1) < 1e-9);
  assert.ok(Math.abs(sceneTravelRate(10.5, 10) - 0.9) < 1e-9);
  assert.equal(sceneTravelRate(10, 11.5), null);
  assert.equal(sceneTravelRate(10, 3), null);
  assert.equal(sceneTravelRate(Number.NaN, 3), null);
});
