import { memo, useId } from "react";
import {
  SCENE_RAIL_Y,
  SCENE_WORLD_TILE_WIDTH,
} from "./sceneMotion";
import "./journeyScenery.css";

/** The scene draws three tiles side by side, so the world never runs out while it slides. */
export const SCENERY_TILE_OFFSETS = [-SCENE_WORLD_TILE_WIDTH, 0, SCENE_WORLD_TILE_WIDTH] as const;

/** Ground heights at the tile seam. Every strip starts and ends on its own height, flat. */
const FIELD_TOP = 262;
const BANK_TOP = SCENE_RAIL_Y + 12;
const PADDY_ROWS = [338, 354, 376, 404] as const;

const tileUses = (id: string) => SCENERY_TILE_OFFSETS.map((offset) => (
  <g key={offset} data-scenery-tile={offset} transform={`translate(${offset} 0)`}>
    <use href={`#${id}`} />
  </g>
));

/** A limestone tower of the karst country, standing on `base`. */
function Karst({ x, base, width, height, className }: {
  x: number; base: number; width: number; height: number; className: string;
}) {
  const w = width;
  const h = height;
  return <path
    className={className}
    d={`M${x} ${base}c${w * 0.05} ${-h * 0.34} ${w * 0.08} ${-h * 0.72} ${w * 0.24} ${-h * 0.86}` +
      `c${w * 0.1} ${-h * 0.09} ${w * 0.2} ${-h * 0.14} ${w * 0.3} ${-h * 0.14}` +
      `c${w * 0.16} 0 ${w * 0.24} ${h * 0.16} ${w * 0.3} ${h * 0.38}` +
      `c${w * 0.05} ${h * 0.24} ${w * 0.1} ${h * 0.44} ${w * 0.16} ${h * 0.62}Z`}
  />;
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <path
    className="scenery-cloud"
    transform={`translate(${x} ${y}) scale(${scale})`}
    d="M0 22c-11 0-15-14-4-18 0-13 18-17 25-7 7-12 28-9 29 4 14-3 21 17 5 21Z"
  />;
}

const farTowers = [
  [-40, 150, 74], [84, 110, 96], [168, 170, 62], [352, 120, 104], [440, 160, 70],
  [596, 130, 88], [700, 104, 116], [776, 160, 66],
] as const;
const midTowers = [[-24, 120, 70], [212, 104, 92], [286, 130, 58], [520, 96, 78], [820, 130, 64]] as const;

/**
 * Sky, sun and limestone hills. They stay still while the fields slide past,
 * which is what gives the scene its depth.
 */
export const JourneyBackdrop = memo(function JourneyBackdrop({ coast = false }: { coast?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <g className="journey-backdrop" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1">
        <stop className="scenery-sky-high" />
        <stop className="scenery-sky-low" offset="1" />
      </linearGradient>
      <g id={`${id}-hills`}>
        {farTowers.map(([x, width, height]) =>
          <Karst key={x} className="scenery-hill scenery-hill--far" x={x} base={FIELD_TOP} width={width} height={height} />)}
        {midTowers.map(([x, width, height]) =>
          <Karst key={x} className="scenery-hill scenery-hill--mid" x={x} base={FIELD_TOP} width={width} height={height} />)}
        <Cloud x={120} y={74} scale={1.1} />
        <Cloud x={430} y={42} scale={0.8} />
        <Cloud x={742} y={96} scale={0.95} />
      </g>
    </defs>
    {/* Sky and field run far past the frame, for stages much taller than the drawing. */}
    <rect x="-900" y="-1600" width="2700" height="1601" className="scenery-sky-cap" />
    <rect x="-900" width="2700" height="420" fill={`url(#${id}-sky)`} />
    <circle className="scenery-sun" cx="640" cy="104" r="34" />
    {tileUses(`${id}-hills`)}
    <rect className={coast ? "scenery-sea" : "scenery-field"} x="-900" y={FIELD_TOP} width="2700" height="160" />
  </g>;
});

function Areca({ x, y, height }: { x: number; y: number; height: number }) {
  return <g className="scenery-areca" transform={`translate(${x} ${y})`}>
    <path className="scenery-trunk" d={`M0 0Q3 ${-height / 2} 0 ${-height}`} />
    <path className="scenery-frond" d={`M0 ${-height}q-11-13-23-5 9-1 14 5-9-1-15 8 11-6 24-8 13 2 24 8-6-9-15-8 5-6 14-5-12-8-23 5Z`} />
  </g>;
}

function Tree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path className="scenery-trunk" d="M0 0V-18" />
    <path className="scenery-crown" d="M-22-14c-9-9-3-22 8-21 1-13 25-15 29-2 13-1 17 17 7 23-9 6-34 7-44 0Z" />
    <path className="scenery-crown-lit" d="M-12-31c3-9 17-11 22-4-8-2-16-1-22 4Z" />
  </g>;
}

function House({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect className="scenery-wall" x="-30" y="-24" width="60" height="24" />
    <path className="scenery-roof" d="M-37-22L-26-42H26L37-22Z" />
    <rect className="scenery-door" x="-5" y="-17" width="11" height="17" />
    <rect className="scenery-pane" x="-23" y="-17" width="11" height="9" />
    <rect className="scenery-pane" x="13" y="-17" width="11" height="9" />
  </g>;
}

function Boat({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path className="scenery-sail" d="M-2-8V-40Q18-26 22-10Z" />
    <path className="scenery-hull" d="M-18-6H26L18 3H-10Z" />
  </g>;
}

/** One 900-unit stretch of land beside the line. Nothing crosses the seam at 0 or 900. */
function LandTile({ coast }: { coast: boolean }) {
  return <g className="scenery-land-tile">
    {coast
      ? <g className="scenery-coast">
        <path className="scenery-glint" d="M60 276h38m92 10h26m188-8h44m120 12h30m152-10h40" />
        <Boat x={236} y={284} />
        <Boat x={690} y={278} />
        <path className="scenery-beach" d={`M0 296C140 290 250 302 420 297S760 290 900 296V${BANK_TOP + 6}H0Z`} />
        <Areca x={96} y={300} height={64} />
        <Areca x={122} y={302} height={48} />
        <Areca x={520} y={300} height={58} />
        <Areca x={842} y={301} height={66} />
      </g>
      : <g className="scenery-inland">
        <path className="scenery-field-strip" d={`M0 272C130 266 240 280 400 274S740 266 900 272V${BANK_TOP + 6}H0Z`} />
        <path className="scenery-pond" d="M318 282h148l20 12H296Z" />
        <path className="scenery-glint" d="M340 287h34m44 2h26" />
        <Tree x={66} y={284} scale={1.05} />
        <House x={132} y={287} />
        <Areca x={182} y={288} height={56} />
        <Areca x={200} y={289} height={42} />
        <Tree x={286} y={288} scale={0.8} />
        <Tree x={556} y={291} scale={0.7} />
        <House x={664} y={288} scale={0.88} />
        <Tree x={720} y={286} scale={1.2} />
        <Areca x={760} y={289} height={60} />
        <Tree x={846} y={290} scale={0.74} />
      </g>}
    {/* Telegraph poles pace the journey: evenly spaced, so speed is easy to read. */}
    <g className="scenery-poles">
      {[75, 225, 375, 525, 675, 825].map((x) => <path key={x} d={`M${x} ${BANK_TOP}V214M${x - 9} 222H${x + 9}`} />)}
      <path className="scenery-wire" d={"M-75 222" + [75, 225, 375, 525, 675, 825, 975].map((x) => `Q${x - 75} 234 ${x} 222`).join("")} />
    </g>
    {/* The embankment and the line itself. */}
    <path className="scenery-ballast" d={`M0 ${SCENE_RAIL_Y + 3}H900V${BANK_TOP + 6}H0Z`} />
    <path className="scenery-sleepers" d={Array.from({ length: 45 }, (_, i) => `M${i * 20 + 4} ${SCENE_RAIL_Y + 5}h11`).join("")} />
    <path className="scenery-rail" d={`M0 ${SCENE_RAIL_Y + 1.5}H900`} />
    {/* Near paddies: flooded plots between grass dykes, larger as they come closer. */}
    <rect className="scenery-bank" y={BANK_TOP + 6} width="900" height="420" />
    {PADDY_ROWS.slice(0, -1).map((top, row) => (
      <g key={top}>
        {Array.from({ length: 4 - row }, (_, column) => {
          const width = 900 / (4 - row);
          return <path
            key={column}
            className={`scenery-paddy scenery-paddy--${(row + column) % 2}`}
            d={`M${column * width + 9} ${top}h${width - 18}l5 ${PADDY_ROWS[row + 1] - top - 5}h${8 - width}Z`}
          />;
        })}
      </g>
    ))}
    <path className="scenery-glint" d="M52 345h30m218 2h22m196-3h34m176 2h24M112 364h44m356 2h52m228-3h36" />
    <path className="scenery-shoots" d={Array.from({ length: 30 }, (_, i) =>
      `M${i * 30 + 12} 371q1-7-3-10m3 10q0-8 4-11`).join("")} />
    <path className="scenery-shoots scenery-shoots--near" d={Array.from({ length: 20 }, (_, i) =>
      `M${i * 45 + 20} 399q1-11-5-15m5 15q0-12 6-17m-6 17q-3-7-9-8`).join("")} />
    <path className="scenery-verge" d="M0 404C90 398 190 406 300 402S520 398 640 404 820 400 900 404V2000H0Z" />
  </g>;
}

/** The moving world: one tile in the DOM, used three times. */
export const JourneyScenery = memo(function JourneyScenery({ coast = false }: { coast?: boolean }) {
  const tileId = `scenery-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return <g className="journey-scenery" aria-hidden="true">
    <defs>
      <g id={tileId} className="scenery-tile-source"><LandTile coast={coast} /></g>
    </defs>
    {tileUses(tileId)}
  </g>;
});

/**
 * A halt seen from the train: platform and canopy behind the line, name board in
 * front of it. Drawn around x = 0 with the rail at SCENE_RAIL_Y.
 */
export function StationHalt({ kind, title, detail }: {
  kind: "departure" | "rest" | "arrival";
  title: string;
  detail: string;
}) {
  const roofY = 188;
  return <g className={`station-halt station-halt--${kind}`}>
    <rect className="station-halt__wall" x="-62" y={roofY + 12} width="124" height={SCENE_RAIL_Y - roofY - 8} />
    <path className="station-halt__posts" d={`M-96 ${roofY + 8}V${SCENE_RAIL_Y - 2}M96 ${roofY + 8}V${SCENE_RAIL_Y - 2}`} />
    <path className="station-halt__roof" d={`M-106 ${roofY + 12}L-92 ${roofY - 8}H92L106 ${roofY + 12}Z`} />
    <rect className="station-halt__platform" x="-108" y={SCENE_RAIL_Y - 8} width="216" height="13" rx="2" />
    {/* The name board stands in front of the line, clear of the train and of a clock in the sky. */}
    <g className="station-halt__board">
      <path d={`M-52 ${SCENE_RAIL_Y + 58}v14M52 ${SCENE_RAIL_Y + 58}v14`} />
      <rect x="-78" y={SCENE_RAIL_Y + 16} width="156" height="44" rx="6" />
      <text className="station-halt__title" y={SCENE_RAIL_Y + 36} textAnchor="middle">{title}</text>
      <text className="station-halt__detail" y={SCENE_RAIL_Y + 51} textAnchor="middle">{detail}</text>
    </g>
  </g>;
}
