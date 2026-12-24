/** The map is drawn in these units, seen from above and a little to the side. */
export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 760;
/** Size of the train on the map, against its size in the scene. */
export const MAP_TRAIN_SCALE = 0.48;
/** Space one carriage takes up on the line. */
export const MAP_CAR_STEP = 138 * MAP_TRAIN_SCALE;
/** Mouths of the two tunnels that carry the line up from one level to the next. */
export const MAP_TUNNELS = { left: 112, right: 1088 } as const;

/** Ways through the mountain are short, so the train is never out of sight for long. */
const TUNNEL_LENGTH = 70;

const heights = [
  (x: number) => 640 + 9 * Math.sin(x / 190),
  (x: number) => 470 + 8 * Math.sin(x / 170 + 1),
  (x: number) => 326 + 6 * Math.sin(x / 200 + 2),
] as const;

/** Rail height at `x` on one of the three levels. */
export const railHeight = (level: number, x: number) => heights[level](x);

/** The three stretches in the open: out from the village, back through the forest, out to the city. */
export const mapLevels = ([[-200, MAP_TUNNELS.right], [MAP_TUNNELS.right, MAP_TUNNELS.left], [MAP_TUNNELS.left, 1240]] as const)
  .reduce<{ from: number; to: number; start: number; length: number; path: string }[]>((levels, [from, to], level) => {
    const before = levels.at(-1);
    const length = Math.abs(to - from);
    const steps = Math.ceil(length / 20);
    const path = Array.from({ length: steps + 1 }, (_, i) => {
      const x = from + ((to - from) * i) / steps;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${heights[level](x).toFixed(1)}`;
    }).join("");
    return [...levels, { from, to, start: before ? before.start + before.length + TUNNEL_LENGTH : 0, length, path }];
  }, []);

const total = mapLevels[2].start + mapLevels[2].length;

/** Where a distance along the line is on the map, and which way the train faces there. */
function position(distance: number) {
  const along = Math.max(0, Math.min(total, Number.isFinite(distance) ? distance : 0));
  let level = 2;
  while (level > 0 && along < mapLevels[level].start) level -= 1;
  const { from, to, start, length } = mapLevels[level];
  const direction = Math.sign(to - from) as 1 | -1;
  // Past the end of a level the train is inside the mountain, a little further on.
  const x = from + direction * (along - start);
  const slope = (heights[level](x + 1) - heights[level](x - 1)) / 2;
  return { x, y: heights[level](x), level, direction, tilt: (Math.atan(slope) * 180) / Math.PI, inTunnel: along - start > length };
}

/** The five stops, in travel order. */
export const mapStops = ([[0, 330], [0, 850], [1, 600], [2, 400], [2, 960]] as const).map(([level, x]) => ({
  x,
  y: heights[level](x),
  distance: mapLevels[level].start + Math.abs(x - mapLevels[level].from),
}));

/** How far along the line a learner is: at a stop, plus a share of the way to the next one. */
export function mapDistance(station: number, fraction: number): number {
  const from = mapStops[Math.min(mapStops.length - 1, Math.max(0, station))];
  const to = mapStops[station + 1];
  return to ? from.distance + (to.distance - from.distance) * Math.min(1, Math.max(0, fraction)) : from.distance;
}

export const mapLine = { total, position };
