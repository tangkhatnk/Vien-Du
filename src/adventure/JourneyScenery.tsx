import { memo, useId } from "react";
import {
  SCENE_RAIL_Y,
  SCENE_WORLD_TILE_WIDTH,
} from "./sceneMotion";
import { curve, karstRidge, type Point } from "./artShapes";
import "./journeyScenery.css";

/** The scene draws three tiles side by side, so the world never runs out while it slides. */
export const SCENERY_TILE_OFFSETS = [-SCENE_WORLD_TILE_WIDTH, 0, SCENE_WORLD_TILE_WIDTH] as const;

/** Ground heights at the tile seam. Every strip starts and ends on its own height, flat. */
const FIELD_TOP = 262;
const BANK_TOP = SCENE_RAIL_Y + 12;

const tileUses = (id: string) => SCENERY_TILE_OFFSETS.map((offset) => (
  <g key={offset} data-scenery-tile={offset} transform={`translate(${offset} 0)`}>
    <use href={`#${id}`} />
  </g>
));

/** Two-tone cloud: a lit top over a shaded belly. */
export function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g className="scenery-cloud" transform={`translate(${x} ${y}) scale(${scale})`}>
    <path className="scenery-cloud__shade" d="M-8 24C-20 24-22 10-10 8C-9-3 7-6 13 2C19-10 39-9 42 4C49-1 60 3 58 11C70 11 70 24 60 24Z" />
    <path d="M-4 20C-15 20-16 9-6 7C-5-3 8-5 14 3C20-9 38-8 41 5C48 0 57 4 55 11C64 11 64 20 55 20C44 16 36 22 26 18C16 23 6 16-4 20Z" />
  </g>;
}

const ridges = {
  far: karstRidge([
    [30, 120, 86], [120, 96, 118], [196, 130, 72], [318, 92, 104], [392, 120, 128], [486, 110, 74],
    [600, 96, 92], [676, 130, 136], [772, 100, 88], [856, 110, 112],
  ], FIELD_TOP + 6, -900, 1800, 900),
  mid: karstRidge([
    [72, 112, 78], [168, 84, 104], [238, 96, 58], [446, 104, 88], [530, 80, 54], [742, 92, 96], [820, 116, 62],
  ], FIELD_TOP + 8, -900, 1800, 900),
  // Low wooded hills close to the fields; mostly hidden behind the trees.
  near: karstRidge([
    [0, 220, 26], [206, 240, 34], [380, 200, 22], [566, 260, 36], [742, 220, 28],
  ], FIELD_TOP + 10, -900, 1800, 900),
};

/**
 * Sky, sun and limestone hills. They stay still while the fields slide past,
 * which is what gives the scene its depth. Each row fades into haze at its foot
 * and catches the sun along its right-hand edges.
 */
export const JourneyBackdrop = memo(function JourneyBackdrop({ coast = false }: { coast?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <g className="journey-backdrop" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1">
        <stop className="scenery-sky-high" />
        <stop className="scenery-sky-low" offset=".64" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop className="scenery-glow" stopOpacity=".75" />
        <stop className="scenery-glow" offset=".3" stopOpacity=".34" />
        <stop className="scenery-glow" offset="1" stopOpacity="0" />
      </radialGradient>
      {(["far", "mid", "near"] as const).map((row) => <g key={row}>
        <linearGradient id={`${id}-${row}`} gradientUnits="userSpaceOnUse" x2="0" y1={row === "far" ? 130 : row === "mid" ? 165 : 225} y2={FIELD_TOP + 8}>
          <stop className={`scenery-ridge--${row}`} />
          <stop className="scenery-haze" offset={row === "near" ? "1.6" : "1"} />
        </linearGradient>
        <clipPath id={`${id}-${row}-edge`}><path d={ridges[row]} /></clipPath>
      </g>)}
      <g id={`${id}-clouds`}>
        <Cloud x={96} y={66} scale={1.15} />
        <Cloud x={272} y={104} scale={0.62} />
        <Cloud x={432} y={38} scale={0.8} />
        <Cloud x={760} y={84} scale={0.95} />
      </g>
    </defs>
    {/* Sky and field run far past the frame, for stages much taller than the drawing. */}
    <rect x="-900" y="-1600" width="2700" height="1601" className="scenery-sky-cap" />
    <rect x="-900" width="2700" height="420" fill={`url(#${id}-sky)`} />
    <circle cx="640" cy="112" r="150" fill={`url(#${id}-glow)`} />
    <circle className="scenery-sun" cx="640" cy="112" r="30" />
    {tileUses(`${id}-clouds`)}
      {(["far", "mid", "near"] as const).map((row) => <g key={row} clipPath={`url(#${id}-${row}-edge)`}>
        <path className={`scenery-rim scenery-rim--${row}`} d={ridges[row]} />
        <path d={ridges[row]} fill={`url(#${id}-${row})`} transform={row === "near" ? "translate(-2 2)" : "translate(-5 3)"} />
      </g>)}
    <rect className={coast ? "scenery-sea" : "scenery-field"} x="-900" y={FIELD_TOP} width="2700" height="160" />
  </g>;
});

export function Areca({ x, y, height }: { x: number; y: number; height: number }) {
  return <g className="scenery-areca" transform={`translate(${x} ${y})`}>
    <ellipse className="scenery-shadow" cx="4" cy="0" rx="12" ry="2.4" />
    <path className="scenery-stem" d={`M-1.8 0Q1.4 ${-height / 2}-1 ${-height}H1.4Q4.2 ${-height / 2} 2.2 0Z`} />
    <g transform={`translate(0 ${-height})`}>
      <path className="scenery-frond scenery-frond--back" d="M0 0C-6-14-19-15-25-5C-17-9-8-7 0 0C6-14 19-15 25-5C17-9 8-7 0 0C-2-10-1-18 5-23C8-15 5-7 0 0Z" />
      <path className="scenery-frond" d="M0 0C-10-9-23-5-27 6C-18-1-8-1 0 0C10-9 23-5 27 6C18-1 8-1 0 0C-8-2-16 5-17 14C-11 6-5 3 0 0C8-2 16 5 17 14C11 6 5 3 0 0Z" />
      <path className="scenery-frond-lit" d="M1-1C9-8 20-5 25 4C17-2 9-3 1-1ZM1-2C3-9 4-15 5-20C7-13 5-7 1-2Z" />
    </g>
  </g>;
}

export function Tree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse className="scenery-shadow" cx="3" cy="0" rx="25" ry="3.4" />
    <path className="scenery-stem" d="M-3.4 1C-1.6-7-2-14-6-21L-3.6-22L.2-15L4-24L6.6-23C2.6-13 2.4-7 4.2 1Z" />
    <path className="scenery-crown scenery-crown--deep" d="M-24-15C-34-20-31-33-21-34C-22-46-7-53 2-46C10-54 26-47 24-35C34-33 34-19 24-15C15-9-14-9-24-15Z" />
    <path className="scenery-crown" d="M-19-20C-27-25-23-34-15-34C-15-44-3-49 4-43C11-50 24-44 22-34C30-31 29-21 21-19C10-14-9-14-19-20Z" />
    <path className="scenery-crown-lit" d="M-1-36C2-45 17-46 20-36C27-33 26-26 20-25C19-31 13-33 9-31C8-36 3-38-1-36ZM-14-27C-13-32-7-33-4-29C-8-30-11-29-14-27Z" />
    <path className="scenery-crown-deep-dab" d="M-15-19q4 2 8 0M2-18q5 2 10-1M-4-24q3 2 6 0" />
  </g>;
}

/** A clump of bamboo, the edge of every northern village. */
function Bamboo({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse className="scenery-shadow" cx="3" cy="0" rx="22" ry="3" />
    <path className="scenery-cane" d="M-8 0Q-13-30-26-48M-4 0Q-5-34-12-60M0 0Q1-36 3-66M4 0Q8-32 18-57M8 0Q15-26 30-42" />
    <path className="scenery-crown scenery-crown--deep" d="M-40-43C-36-55-24-57-19-51C-19-65-5-71 3-65C11-73 24-66 25-56C35-57 42-48 41-38C33-45 25-43 21-37C16-46 8-46 3-39C-3-47-12-46-16-38C-22-46-32-48-40-43Z" />
    <path className="scenery-crown-lit" d="M4-66C12-72 23-66 24-57C18-62 10-62 4-58ZM26-55C34-56 40-49 40-41C35-47 30-49 25-48Z" />
  </g>;
}

export function House({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse className="scenery-shadow" cx="4" cy="1" rx="46" ry="4" />
    <path className="scenery-plinth" d="M-37-3H37V1H-37Z" />
    <rect className="scenery-wall" x="-32" y="-25" width="64" height="22" />
    <path className="scenery-wall-shade" d="M-32-25H32V-19H-32Z" />
    {/* Three bays: shuttered windows either side of double doors. */}
    <path className="scenery-wood" d="M-8-19H8V-3H-8ZM-26-18H-14V-8H-26ZM14-18H26V-8H14Z" />
    <path className="scenery-pane" d="M-6.5-17H-.7V-5H-6.500ZM.7-17H6.500V-5H.7ZM-24.5-16.500H-15.500V-9.500H-24.500ZM15.5-16.500H24.500V-9.500H15.500Z" />
    <path className="scenery-post" d="M-33-25V-2M-11-25V-2M11-25V-2M33-25V-2" />
    {/* Tiled roof with upturned ridge ends. */}
    <path className="scenery-roof" d="M-42-22C-35-27-31-35-29-43Q0-39 29-43C31-35 35-27 42-22Q0-25-42-22Z" />
    <path className="scenery-roof-lines" d="M-22-41.500L-28-24M-15-41L-19-23.500M-8-40.500L-10-23.500M0-40.500V-23.500M8-40.500L10-23.500M15-41L19-23.500M22-41.500L28-24" />
    <path className="scenery-roof-ridge" d="M-31-45Q0-40 31-45" />
  </g>;
}

export function Boat({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path className="scenery-boat-shade" d="M-20 5H28L18 9H-10Z" />
    <path className="scenery-sail" d="M-3-9C-8-22-6-36 0-46C14-38 24-24 25-10C14-7 6-7-3-9Z" />
    <path className="scenery-sail-ribs" d="M-6-19Q9-23 20-19M-6-28Q6-33 15-29M-4-37Q3-40 8-38" />
    <path className="scenery-stem" d="M-2-6L0-48H1.500L1-6Z" />
    <path className="scenery-hull" d="M-22-7Q2-2 30-9Q26 4 18 5H-10Q-19 3-22-7Z" />
  </g>;
}

/** Someone in a leaf hat, bent over the seedlings. */
function Farmer({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path className="scenery-figure" d="M-3 0L-2-9C-3-14 3-17 8-15L11-7L9-6.500L6-11L3-8L3 0H.5L.3-6L-.8 0Z" />
    <path className="scenery-hat" d="M3-15L11-20L15-12Q9-11 3-15Z" />
  </g>;
}

function Buffalo({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse className="scenery-shadow" cx="0" cy="0" rx="17" ry="2" />
    <path className="scenery-buffalo" d="M-14-3V-11C-13-16-6-17 0-16C6-18 11-17 13-14L18-14C21-13 22-10 20-8L15-8C14-6 12-5 11-5V0H8.500V-5H-6V0H-8.500L-9-5L-11 0H-13.500Z" />
    <path className="scenery-horn" d="M14-14C12-19 16-22 20-20M16-14C17-17 20-18 23-17" />
  </g>;
}

const wave = (x: number, base: number, size: number, phase: number) =>
  base + Math.sin((x * 2 * Math.PI) / 900 + phase) * size + Math.sin((x * 6 * Math.PI) / 900 + phase) * size * 0.35;

/**
 * Near paddies: curved plots between grass dykes, larger as they come closer. The
 * first and last plot of a row are the same one, seen from either side of the seam.
 */
const paddyRows = [
  { top: 326, bottom: 339, cuts: [-158, 64, 230, 380, 560, 742, 964], size: 1.5, dyke: 3, lean: 8 },
  { top: 342, bottom: 361, cuts: [-70, 150, 400, 610, 830, 1050], size: 2, dyke: 4, lean: 14 },
  { top: 365, bottom: 396, cuts: [-210, 90, 400, 690, 990], size: 2.6, dyke: 6, lean: 24 },
].map((row, index) => ({
  ...row,
  plots: row.cuts.slice(0, -1).map((left, i) => {
    const right = row.cuts[i + 1];
    const across = (y: number, size: number, shift: number) => Array.from({ length: 7 }, (_, step): Point => {
      const x = left + row.dyke + ((right - left - row.dyke * 2) * step) / 6;
      return [x + shift, wave(x, y, size, index)];
    });
    const top = across(row.top, row.size, row.lean / 2);
    const bottom = across(row.bottom, row.size, -row.lean / 2).reverse();
    return { d: `${curve(top)}${curve(bottom, "L")}Z`, flooded: (i % (row.cuts.length - 2)) % 2 === index % 2, left, right };
  }),
}));

/** Seedlings stand in rows, sparse in flooded plots and thick in green ones. */
const seedlings = paddyRows.map((row, index) => {
  const step = 7 + index * 4;
  const tall = 3.5 + index * 2.6;
  const lines = 2 + (index > 0 ? 1 : 0);
  let d = "";
  for (const plot of row.plots) {
    for (let line = 0; line < lines; line += 1) {
      const t = (line + 0.8) / lines;
      const y0 = row.top + (row.bottom - row.top) * t;
      for (let x = plot.left + row.dyke + row.lean + (line % 2) * step * 0.5; x < plot.right - row.dyke - row.lean; x += plot.flooded ? step * 2.4 : step) {
        const y = wave(x, y0, row.size, index);
        d += `M${x.toFixed(0)} ${y.toFixed(1)}q-.5${(-tall * 0.6).toFixed(1)}${(-tall * 0.4).toFixed(1)}${(-tall).toFixed(1)}m${(tall * 0.4).toFixed(1)} ${tall.toFixed(1)}q.5${(-tall * 0.7).toFixed(1)} ${(tall * 0.5).toFixed(1)}${(-tall * 1.05).toFixed(1)}`;
      }
    }
  }
  return d;
});

const stones = Array.from({ length: 150 }, (_, i) =>
  `M${(i * 37.7) % 898 + 1} ${SCENE_RAIL_Y + 9 + ((i * 7) % 9)}h${1.4 + (i % 3) * 0.6}`).join("");

/** One 900-unit stretch of land beside the line. Nothing crosses the seam at 0 or 900. */
function LandTile({ id, coast }: { id: string; coast: boolean }) {
  return <g className="scenery-land-tile">
    <defs>
      <linearGradient id={`${id}-ground`} x2="0" y2="1">
        <stop className="scenery-ground-far" />
        <stop className="scenery-ground-near" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-flood`} x2="0" y2="1">
        <stop className="scenery-flood-far" />
        <stop className="scenery-flood-near" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-rice`} x2="0" y2="1">
        <stop className="scenery-rice-far" />
        <stop className="scenery-rice-near" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-bank`} x2="0" y2="1">
        <stop className="scenery-bank-lit" />
        <stop className="scenery-bank-deep" offset="1" />
      </linearGradient>
    </defs>
    {coast
      ? <g className="scenery-coast">
        <rect y={FIELD_TOP} width="900" height="36" fill={`url(#${id}-flood)`} />
        <path className="scenery-glint" d="M60 270h38m92 6h26m188-7h44m120 9h30m152-8h40M130 283h22m170 3h40m210-2h26m150 3h18" />
        <Boat x={236} y={280} />
        <g transform="translate(560 270) scale(.6)"><Boat x={0} y={0} /></g>
        <Boat x={700} y={277} />
        <path className="scenery-surf" d="M0 291C140 285 250 297 420 292S760 285 900 291" />
        <path className="scenery-beach" d={`M0 294C140 288 250 300 420 295S760 288 900 294V${BANK_TOP + 6}H0Z`} />
        <Areca x={96} y={299} height={64} />
        <Areca x={122} y={300} height={46} />
        <Tree x={330} y={300} scale={0.62} />
        <Areca x={520} y={299} height={58} />
        <Areca x={842} y={299} height={66} />
      </g>
      : <g className="scenery-inland">
        {/* The far fields: a hedge line, then strips of paddy in the haze. */}
        <path className="scenery-hedge" d={curve([...Array.from({ length: 46 }, (_, i): Point =>
          [i * 20, FIELD_TOP + 2 - (i === 0 || i === 45 ? 5 : 3 + ((i * 7) % 5) * 1.5)])]) + `V${FIELD_TOP + 5}H0Z`} />
        <path className="scenery-far-plot" d="M20 267H190L176 271H8ZM230 266H420L430 270H222ZM500 267H660L652 271H494ZM700 266H880L890 270H704Z" />
        <path className="scenery-field-strip" d={`M0 273C130 268 240 280 400 275S740 268 900 273V${BANK_TOP + 6}H0Z`} fill={`url(#${id}-ground)`} />
        <path fill={`url(#${id}-flood)`} d="M322 283C360 279 420 281 462 282C486 284 492 291 470 294C420 297 350 297 318 294C296 291 300 285 322 283Z" />
        <path className="scenery-glint" d="M340 287h34m44 2h26m-70 3h20" />
      </g>}
    {/* Telegraph poles pace the journey: evenly spaced, so speed is easy to read. */}
    <g className="scenery-poles">
      <path className="scenery-wire" d={"M-75 224" + [75, 225, 375, 525, 675, 825, 975].map((x) => `Q${x - 75} 235 ${x} 224`).join("") +
        "M-75 230" + [75, 225, 375, 525, 675, 825, 975].map((x) => `Q${x - 75} 241 ${x} 230`).join("")} />
      {[75, 225, 375, 525, 675, 825].map((x) => <path key={x} d={`M${x} ${BANK_TOP - 8}V217M${x - 8} 224H${x + 8}M${x - 6} 230H${x + 6}`} />)}
    </g>
    {!coast && <g>
      <Bamboo x={34} y={287} scale={0.86} />
      <Tree x={96} y={286} scale={0.92} />
      <House x={160} y={291} />
      <Areca x={214} y={291} height={62} />
      <Areca x={232} y={292} height={46} />
      <Tree x={290} y={291} scale={0.7} />
      <Buffalo x={510} y={294} />
      <Tree x={562} y={291} scale={0.78} />
      <Bamboo x={612} y={290} scale={0.72} />
      <House x={682} y={292} scale={0.86} />
      <Areca x={730} y={292} height={58} />
      <Tree x={782} y={290} scale={1.12} />
      <Tree x={846} y={291} scale={0.66} />
    </g>}
    {/* The embankment and the line itself. */}
    <path className="scenery-ballast" d={`M0 ${SCENE_RAIL_Y + 3}H900V${BANK_TOP + 7}H0Z`} />
    <path className="scenery-stones" d={stones} />
    <path className="scenery-sleepers" d={Array.from({ length: 60 }, (_, i) => `M${i * 15 + 3} ${SCENE_RAIL_Y + 5.2}h8.5`).join("")} />
    <path className="scenery-rail" d={`M0 ${SCENE_RAIL_Y + 1.8}H900`} />
    <path className="scenery-rail-lit" d={`M0 ${SCENE_RAIL_Y + 0.7}H900`} />
    <rect className="scenery-bank" y={BANK_TOP + 6} width="900" height="420" />
    <rect y={BANK_TOP + 6} width="900" height="12" fill={`url(#${id}-bank)`} />
    {paddyRows.map((row, index) => <g key={row.top}>
      {row.plots.map((plot) => <g key={plot.left}>
        <path className="scenery-dyke" d={plot.d} transform={`translate(0 ${1 + index * 0.8})`} />
        <path d={plot.d} fill={`url(#${id}-${plot.flooded ? "flood" : "rice"})`} />
      </g>)}
      <path className={`scenery-shoots scenery-shoots--${index}`} d={seedlings[index]} />
    </g>)}
    <path className="scenery-glint" d="M52 333h30m318 1h22m346-2h24M112 350h34m420 3h42M100 378h52m600 4h60m-560 6h30" />
    <Farmer x={214} y={356} />
    <Farmer x={236} y={358} flip />
    <Farmer x={604} y={354} />
    {/* Egrets. */}
    <path className="scenery-egret" d="M430 351q1-6 5-7q-1-5 2-7l3 1l-2 1q-1 3 0 5q1 5-4 7v5m-2-5v5M452 354q1-5 4-6q-1-4 2-6l2 1l-1 1q-1 2 0 4q0 4-3 6v4" />
    <path className="scenery-verge" d="M0 402C90 397 190 405 300 401S520 397 640 402 820 398 900 402V2000H0Z" />
    <path className="scenery-tufts" d={Array.from({ length: 64 }, (_, i) => {
      const x = i * 14 + 6;
      const h = 7 + ((i * 5) % 4) * 2.5;
      return `M${x} 405q-1-${h * 0.6}-4-${h}m4 ${h}q0-${h * 0.7} 1-${h * 1.25}m-1 ${h * 1.25}q1-${h * 0.6} 5-${h * 0.9}`;
    }).join("")} />
  </g>;
}

/** The moving world: one tile in the DOM, used three times. */
export const JourneyScenery = memo(function JourneyScenery({ coast = false }: { coast?: boolean }) {
  const tileId = `scenery-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return <g className="journey-scenery" aria-hidden="true">
    <defs>
      <g id={tileId} className="scenery-tile-source"><LandTile id={tileId} coast={coast} /></g>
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
  const ground = SCENE_RAIL_Y - 9;
  return <g className={`station-halt station-halt--${kind}`}>
    {/* The station house, then the canopy over the platform. */}
    <path className="station-halt__wall" d={`M-70 ${roofY + 22}H70V${ground}H-70Z`} />
    <path className="station-halt__shade" d={`M-70 ${roofY + 22}H70V${roofY + 40}H-70Z`} />
    <path className="scenery-wood" d={`M-56 ${roofY + 48}h26v${ground - roofY - 48}h-26ZM30 ${roofY + 48}h26v${ground - roofY - 48}h-26ZM-18 ${roofY + 50}h36v28h-36Z`} />
    <path className="scenery-pane" d={`M-53 ${roofY + 51}h9v24h-9ZM-42 ${roofY + 51}h9v24h-9ZM33 ${roofY + 51}h9v24h-9ZM44 ${roofY + 51}h9v24h-9ZM-15 ${roofY + 53}h14v22h-14ZM1 ${roofY + 53}h14v22H1Z`} />
    <path className="station-halt__posts" d={`M-98 ${roofY + 10}V${ground}M98 ${roofY + 10}V${ground}M-98 ${roofY + 30}l14-16M98 ${roofY + 30}l-14-16`} />
    <path className="station-halt__roof" d={`M-114 ${roofY + 14}C-104 ${roofY + 8}-98 ${roofY - 2}-95 ${roofY - 14}Q0 ${roofY - 9} 95 ${roofY - 14}C98 ${roofY - 2} 104 ${roofY + 8} 114 ${roofY + 14}Q0 ${roofY + 10}-114 ${roofY + 14}Z`} />
    <path className="scenery-roof-lines" d={Array.from({ length: 13 }, (_, i) => `M${(i - 6) * 14} ${roofY - 10}L${(i - 6) * 16.5} ${roofY + 11}`).join("")} />
    <path className="station-halt__valance" d={"M-108 " + (roofY + 13) + "q6 9 12 0".repeat(18)} />
    <path className="scenery-roof-ridge" d={`M-98 ${roofY - 16}Q0 ${roofY - 10} 98 ${roofY - 16}`} />
    <circle className="station-halt__clock" cx="0" cy={roofY + 1} r="8" />
    <path className="station-halt__hands" d={`M0 ${roofY - 4}V${roofY + 1}L4 ${roofY + 3}`} />
    <path className="station-halt__platform" d={`M-116 ${ground}H116V${SCENE_RAIL_Y + 3}H-116Z`} />
    <path className="station-halt__edge" d={`M-116 ${ground + 1.5}H116`} />
    {/* The name board stands in front of the line, clear of the train and of a clock in the sky. */}
    <g className="station-halt__board">
      <path d={`M-52 ${SCENE_RAIL_Y + 58}v14M52 ${SCENE_RAIL_Y + 58}v14`} />
      <rect x="-78" y={SCENE_RAIL_Y + 16} width="156" height="44" rx="6" />
      <text className="station-halt__title" y={SCENE_RAIL_Y + 36} textAnchor="middle">{title}</text>
      <text className="station-halt__detail" y={SCENE_RAIL_Y + 51} textAnchor="middle">{detail}</text>
    </g>
  </g>;
}
