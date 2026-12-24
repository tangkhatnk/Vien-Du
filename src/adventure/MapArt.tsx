import { memo } from "react";
import { blob, curve, karstRidge, type Point } from "./artShapes";
import { Areca, Boat, Cloud, House, Tree } from "./JourneyScenery";
import { MAP_TUNNELS, MAP_WIDTH, mapLevels, mapStops, railHeight } from "./mapGeometry";
import "./mapArt.css";

/** The corner of the map around each stop, used for its postcard. */
export const stopViews = [
  "165 486 330 208",
  "690 476 330 208",
  "435 340 330 208",
  "235 172 330 208",
  "800 150 330 208",
] as const;

function Pine({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse className="scenery-shadow" cx="4" cy="0" rx="16" ry="3" />
    <path className="scenery-stem" d="M-2.5 0L-1.5-12H1.5L2.5 0Z" />
    <path className="scenery-crown scenery-crown--deep" d="M0-58C-4-46-9-41-13-38C-10-37-8-37-7-37C-10-29-15-24-20-21C-16-20-13-20-11-20C-14-14-19-10-24-7C-10-3 10-3 24-7C19-10 14-14 11-20C13-20 16-20 20-21C15-24 10-29 7-37C8-37 10-37 13-38C9-41 4-46 0-58Z" />
    <path className="scenery-crown" d="M0-58C4-46 9-41 13-38C10-37 8-37 7-37C10-29 15-24 20-21C16-20 13-20 11-20C14-14 19-10 24-7C16-5 8-4 1-4C5-10 3-15 1-20C5-26 3-32 0-37C3-43 1-50 0-58Z" />
    <path className="scenery-crown-lit" d="M2-50C5-44 9-40 12-38.5C8-39 5-41 2-50ZM7-35C10-29 14-25 18-22C12-23 8-27 7-35ZM11-18C14-13 18-10 22-8C16-8 12-12 11-18Z" />
  </g>;
}

function Turbine({ x, y, height, turn }: { x: number; y: number; height: number; turn: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse className="scenery-shadow" cx="6" cy="0" rx="16" ry="3" />
    <path className="map-turbine" d={`M-3.5 0L-1.5 ${-height}H1.5L3.5 0Z`} />
    <path className="map-turbine-shade" d={`M.5 0L.3 ${-height}H1.5L3.5 0Z`} />
    <g transform={`translate(0 ${-height}) rotate(${turn}) scale(.82)`}>
      {[0, 120, 240].map((blade) =>
        <path key={blade} className="map-turbine" transform={`rotate(${blade})`} d="M-1.5 0C-5-9-3-26 0-44C1.5-28 2.5-12 1.5 0Z" />)}
      <circle className="map-turbine-hub" r="3.4" />
    </g>
  </g>;
}

function Kite({ x, y, turn }: { x: number; y: number; turn: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path className="map-kite-line" d="M0 13Q-18 34-8 74" />
    <path className="map-kite" d="M0-15L12-2L0 15L-12-2Z" />
    <path className="map-kite-lit" d="M0-15L12-2H0ZM0-2V15L-12-2Z" />
  </g>;
}

/** One building: a lit front, a side in shade, rows of windows with some dark. */
function Tower({ x, y, width, height, tone, top }: {
  x: number; y: number; width: number; height: number; tone: 0 | 1 | 2; top?: "mast" | "step";
}) {
  const columns = Math.max(2, Math.floor((width * 0.72 - 3) / 6.5));
  const rows = Math.floor((height - 10) / 8.5);
  const gap = (width * 0.72 - 3) / columns;
  return <g className={`map-tower map-tower--${tone}`} transform={`translate(${x} ${y - height})`}>
    {top === "mast" && <path className="map-mast" d={`M${width * 0.36} 0V-30M${width * 0.36 - 4}-18h8`} />}
    {top === "step" && <path d={`M${width * 0.14} 0V-9H${width * 0.58}V0Z`} />}
    <rect width={width} height={height} />
    <path className="map-tower-side" d={`M${width * 0.72} 0H${width}V${height}H${width * 0.72}Z`} />
    <path className="map-tower-cap" d={`M0 0H${width}V2.5H0Z`} />
    <path
      className="scenery-pane"
      d={Array.from({ length: columns * rows }, (_, i) => (i * 7 + tone * 3) % 6 === 0
        ? ""
        : `M${(3 + (i % columns) * gap).toFixed(1)} ${6 + Math.floor(i / columns) * 8.5}h${(gap - 2.4).toFixed(1)}v4.5h${(2.4 - gap).toFixed(1)}Z`).join("")}
    />
  </g>;
}

/** Mountain at the edge of the map, with the line running into it and out again higher up. */
function TunnelMountain({ id, side }: { id: string; side: "left" | "right" }) {
  const right = side === "right";
  const mouth = MAP_TUNNELS[side];
  // Drawn for the right-hand edge; the left one is its mirror image.
  const [low, high] = right ? [0, 1] : [1, 2];
  const lowY = railHeight(low, mouth);
  const highY = railHeight(high, mouth);
  const outline: Point[] = [
    [-52, lowY + 26], [-44, lowY - 24], [-34, lowY - 62], [-40, highY + 34], [-34, highY - 22],
    [-18, highY - 62], [14, highY - 92], [50, highY - 104], [84, highY - 78], [104, highY - 20], [150, highY + 20],
  ];
  return <g transform={`translate(${mouth} 0) scale(${right ? 1 : -1} 1)`}>
    <path className="scenery-shadow" d={`M-86 ${lowY + 30}Q-40 ${lowY + 14} 150 ${lowY + 20}V${lowY + 44}H-60Z`} />
    <path d={`${curve(outline)}V${lowY + 34}Q40 ${lowY + 44}-52 ${lowY + 26}Z`} fill={`url(#${id}-crag)`} />
    {/* Lit faces and gullies. */}
    <path className="map-crag-lit" d={`M-18 ${highY - 62}C-2 ${highY - 78} 8 ${highY - 88} 26 ${highY - 96}C18 ${highY - 72} 22 ${highY - 56} 8 ${highY - 44}C2 ${highY - 52}-8 ${highY - 52}-18 ${highY - 62}ZM56 ${highY - 100}C70 ${highY - 92} 78 ${highY - 84} 86 ${highY - 70}C74 ${highY - 60} 72 ${highY - 40} 60 ${highY - 30}C62 ${highY - 56} 52 ${highY - 76} 56 ${highY - 100}Z`} />
    <path className="map-crag-lit" d={`M-30 ${highY + 40}C-10 ${highY + 34} 10 ${highY + 44} 24 ${highY + 38}C20 ${highY + 58} 4 ${highY + 66}-6 ${highY + 84}C-16 ${highY + 72}-26 ${highY + 66}-30 ${highY + 40}ZM50 ${highY + 20}C64 ${highY + 34} 66 ${highY + 58} 82 ${highY + 72}C70 ${highY + 84} 66 ${highY + 100} 52 ${highY + 104}C58 ${highY + 72} 44 ${highY + 52} 50 ${highY + 20}Z`} />
    <path className="map-crag-gully" d={`M34 ${highY - 92}Q26 ${highY - 40} 40 ${highY + 10}T34 ${lowY - 20}M88 ${highY - 40}Q80 ${highY + 20} 94 ${highY + 80}`} />
    {[highY, lowY].map((y) => <g key={y} transform={`translate(0 ${y})`}>
      <path className="map-portal-stone" d="M-25 8V-22C-25-42-12-50 0-50S25-42 25-22V8Z" />
      <path className="map-portal-joints" d="M-25-8h8M-24-26l8 3M-17-42l6 7M0-50v9M17-42l-6 7M24-26l-8 3M25-8h-8" />
      <path className="map-portal" d="M-17 8V-20C-17-34-8-41 0-41S17-34 17-20V8Z" />
    </g>)}
    {[[-26, highY - 34, 0.4], [30, highY - 84, 0.46], [4, highY - 70, 0.4], [82, highY - 58, 0.5], [44, highY - 40, 0.44], [70, highY - 16, 0.5],
      [40, highY + 58, 0.5], [84, highY + 66, 0.56], [56, highY + 108, 0.54], [-30, highY + 74, 0.4], [-14, highY + 92, 0.42], [94, highY + 122, 0.6]]
      .map(([x, y, size]) => <Pine key={`${x} ${y}`} x={x} y={y} scale={size} />)}
    <Tree x={4} y={lowY + 42} scale={0.7} />
    <Tree x={52} y={lowY + 38} scale={1.05} />
    <Tree x={62} y={highY + 22} scale={0.62} />
  </g>;
}

/** The railway itself: ballast, sleepers, two rails. */
function Track() {
  return <g fill="none">
    {mapLevels.map(({ path, start }) => <g key={start}>
      <path className="map-track-shadow" d={path} transform="translate(0 7)" />
      <path className="map-track-bed" d={path} transform="translate(0 2)" />
      <path className="map-track-sleepers" d={path} transform="translate(0 2)" />
      <path className="map-track-rail" d={path} transform="translate(0 -1.5)" />
      <path className="map-track-rail" d={path} transform="translate(0 4.5)" />
    </g>)}
  </g>;
}

/** A small tiled station beside the line at every stop. */
function StationHut({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path className="scenery-plinth" d="M-50-10H50V-4H-50Z" />
    <g transform="translate(0 -9) scale(.86)"><House x={0} y={0} /></g>
    <path className="map-lamp-post" d="M-44-10V-32M44-10V-32" />
    <path className="map-lamp" d="M-47-37h6v6h-6ZM41-37h6v6h-6Z" />
  </g>;
}

const terraceLine = (step: number): Point[] => Array.from({ length: 17 }, (_, i) => {
  const x = -10 + i * 40;
  const rise = 46 * Math.exp(-(((x - 236) / 120) ** 2)) + 20 * Math.exp(-(((x - 452) / 70) ** 2));
  return [x, 524 + step * 13 - rise * (1 - step / 8) + Math.sin(x / 34 + step) * 1.8];
});

/** Rice terraces: every step follows the hillside, flooded ones hold the sky. */
function Terraces({ id }: { id: string }) {
  return <g clipPath={`url(#${id}-terraces)`}>
    {Array.from({ length: 7 }, (_, step) => <g key={step}>
      <path className="map-terrace-edge" d={`${curve(terraceLine(step))}V640H-10Z`} />
      <path
        transform="translate(0 2.5)"
        d={`${curve(terraceLine(step))}V640H-10Z`}
        fill={`url(#${id}-${step % 3 === 1 ? "water" : "rice"})`}
      />
    </g>)}
    <path className="scenery-glint" d="M150 508h34m40-10h26m150 14h22M96 548h30m190 6h36m70 4h20" />
  </g>;
}

const dots = (count: number, x0: number, y0: number, width: number, height: number) =>
  Array.from({ length: count }, (_, i): Point => {
    // Scattered, but always the same way.
    const [a, b] = [Math.sin((i + 1) * 127.1 + x0) * 43758.5, Math.sin((i + 1) * 311.7 + y0) * 24634.6];
    return [x0 + (a - Math.floor(a)) * width, y0 + (b - Math.floor(b)) * height];
  });

/** Grass flecks, so open ground is never one flat colour. */
const flecks = [
  ...dots(46, 140, 348, 900, 24), ...dots(26, 700, 496, 340, 24), ...dots(64, 700, 524, 340, 88), ...dots(60, 690, 664, 490, 86),
].map(([x, y]) => `M${x.toFixed(0)} ${y.toFixed(0)}q-1-3-3-5m3 5q0-4 2-6`).join("");

function Highlands({ id, coast }: { id: string; coast: boolean }) {
  return coast
    ? <g className="map-coast">
      <path d={karstRidge([[250, 90, 64], [312, 70, 44], [470, 110, 78], [560, 70, 40]], 236, 180, 640)} fill={`url(#${id}-far)`} />
      <rect y="232" width="800" height="90" fill={`url(#${id}-water)`} />
      <path className="scenery-glint" d="M70 250h44m120 10h34m70-12h48m110 14h40M150 276h36m190 6h44m80-14h28" />
      <Boat x={214} y={272} />
      <g transform="translate(372 254) scale(.62)"><Boat x={0} y={0} /></g>
      <path className="scenery-surf" d="M0 298Q160 284 330 296T640 290 800 280" />
      <path d="M0 302Q160 288 330 300T640 294 800 284V340H0Z" fill="var(--art-sand)" />
      <path d={blob([[560, 296], [574, 262], [606, 246], [652, 250], [686, 276], [700, 300], [630, 308]])} fill={`url(#${id}-crag)`} />
      <g transform="translate(626 250)">
        <path className="map-lighthouse" d="M-12 0L-8-62H8L12 0Z" />
        <path className="map-lighthouse-band" d="M-11-14H11L10-28H-10ZM-9-42H9L8.5-54H-8.5Z" />
        <path className="map-tower-side" d="M4 0L3-62H8L12 0Z" />
        <path className="map-lighthouse-rail" d="M-11-63H11" />
        <path className="scenery-pane" d="M-6-76H6V-64H-6Z" />
        <path className="scenery-roof" d="M-9-76Q0-90 9-76Z" />
      </g>
    </g>
    : <g className="map-mountain">
      <path d={karstRidge([[60, 190, 130], [190, 150, 172], [330, 170, 118], [470, 150, 160], [610, 180, 126], [742, 130, 84]], 292, -10, 830)} fill={`url(#${id}-far)`} />
      <path d={karstRidge([[120, 130, 92], [262, 110, 68], [540, 130, 98], [662, 120, 66]], 300, 30, 740)} fill={`url(#${id}-mid)`} />
      <ellipse cx="420" cy="276" rx="330" ry="26" fill={`url(#${id}-mist)`} />
    </g>;
}

function City({ id }: { id: string }) {
  return <g>
    <path className="map-skyline" d="M730 292V262h16v-14h18v22h14v-34h20v26h12v-44h16v52h20v-30h22v18h14v-52h12v-10h8v10h10v56h22v-24h18v-20h20v44h18v-58h20v36h16v-18h18v30h22v-44h18v26h20v-12h18v24h22v-30h16v24h12v32Z" />
    <Tower tone={1} x={792} y={302} width={34} height={72} />
    <Tower tone={0} x={832} y={302} width={30} height={104} top="mast" />
    <Tower tone={2} x={866} y={302} width={36} height={62} />
    <Tower tone={1} x={1006} y={302} width={34} height={92} top="step" />
    <Tower tone={0} x={1046} y={302} width={36} height={122} top="mast" />
    <Tower tone={2} x={1086} y={302} width={34} height={78} top="step" />
    <Tower tone={1} x={1126} y={302} width={40} height={100} />
    <Tower tone={2} x={1170} y={302} width={36} height={64} />
    <Tower tone={0} x={764} y={304} width={26} height={44} />
    {/* The river quay in front of the towers. */}
    <path d="M700 312Q860 294 1200 300V318Q900 312 720 322Z" fill={`url(#${id}-water)`} />
    <path className="scenery-glint" d="M820 306h34m60-2h26m70 1h40m50 1h30" />
  </g>;
}

/**
 * The whole map, once, as something other drawings can `<use>`: the finished picture,
 * the uncoloured paper and the postcards are all this one drawing.
 */
export const MapArt = memo(function MapArt({ id, coast = false }: { id: string; coast?: boolean }) {
  const gradient = (name: string, from: string, to: string, y1?: number, y2?: number) =>
    <linearGradient id={`${id}-${name}`} x1="0" x2="0" y1={y1 ?? 0} y2={y2 ?? 1} gradientUnits={y1 === undefined ? undefined : "userSpaceOnUse"}>
      <stop className={from} />
      <stop className={to} offset="1" />
    </linearGradient>;
  return <g id={id}>
    <defs>
      {gradient("sky", "scenery-sky-high", "scenery-sky-low", 0, 250)}
      {gradient("far", "scenery-ridge--far", "scenery-haze", 120, 296)}
      {gradient("mid", "scenery-ridge--mid", "scenery-haze", 190, 330)}
      {gradient("water", "scenery-flood-far", "scenery-flood-near")}
      {gradient("rice", "scenery-rice-far", "scenery-rice-near")}
      {gradient("ground", "scenery-ground-far", "scenery-ground-near")}
      {gradient("forest", "map-forest-far", "map-forest-near")}
      {gradient("crag", "map-crag-top", "map-crag-foot")}
      <radialGradient id={`${id}-glow`}>
        <stop className="scenery-glow" stopOpacity=".9" />
        <stop className="scenery-glow" offset=".34" stopOpacity=".4" />
        <stop className="scenery-glow" offset="1" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-mist`}>
        <stop className="map-mist" stopOpacity=".85" />
        <stop className="map-mist" offset=".5" stopOpacity=".5" />
        <stop className="map-mist" offset="1" stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}-terraces`}><path d={blob([[-20, 540], [60, 498], [180, 470], [300, 476], [420, 496], [520, 512], [556, 548], [530, 600], [420, 624], [200, 626], [-20, 620]])} /></clipPath>
    </defs>

    <rect width={MAP_WIDTH} height="320" fill={`url(#${id}-sky)`} />
    <path className="map-stars" d={dots(34, 20, 14, 760, 130).map(([x, y], i) => `M${x.toFixed(0)} ${y.toFixed(0)}h.1${i % 4 ? "" : "m0-3v6m-3-3h6"}`).join("")} />
    <circle cx="944" cy="196" r="190" fill={`url(#${id}-glow)`} />
    <circle className="scenery-sun" cx="944" cy="196" r="46" />
    <Cloud x={150} y={44} scale={1.2} />
    <Cloud x={450} y={76} scale={0.85} />
    <Cloud x={700} y={36} scale={1.05} />
    <Cloud x={1080} y={66} scale={0.9} />
    <Highlands id={id} coast={coast} />
    <City id={id} />

    {/* The high plateau: the pass, then the road into the city. */}
    <path d={`${curve([[0, 306], [150, 298], [330, 308], [520, 300], [720, 312], [920, 308], [1200, 314]])}V470H0Z`} fill={`url(#${id}-ground)`} />
    <path className="map-path" d="M452 312C440 340 520 352 610 350S820 356 900 346" />
    {!coast && <g transform="translate(300 312)">
      {/* The observatory that gives the pass its name. */}
      <ellipse className="scenery-shadow" cx="6" cy="1" rx="46" ry="5" />
      <path className="scenery-wall" d="M-28-26H28V0H-28Z" />
      <path className="map-tower-side" d="M12-26H28V0H12Z" />
      <path className="map-dome" d="M-31-26A31 31 0 0 1 31-26Z" />
      <path className="map-dome-lit" d="M8-56A31 31 0 0 1 28-34C20-36 12-46 8-56Z" />
      <path className="map-dome-slit" d="M-10-55L-2-57L8-26H-2Z" />
      <path className="map-telescope" d="M-3-44L-18-66" />
      <path className="scenery-wood" d="M-6-15H6V0H-6Z" />
      <path className="scenery-pane" d="M-22-18h8v8h-8ZM14-18h8v8h-8Z" />
    </g>}
    <Tree x={176} y={312} scale={0.7} />
    <Tree x={502} y={312} scale={0.62} />
    <Tree x={560} y={314} scale={0.8} />
    <Tree x={690} y={318} scale={0.6} />
    <Tree x={734} y={320} scale={0.72} />
    <Tree x={1136} y={322} scale={0.72} />

    {/* The forest that keeps its own mist. */}
    <path d={`${curve([[0, 388], [140, 372], [320, 378], [500, 366], [700, 376], [900, 364], [1060, 376], [1200, 368]])}V560H0Z`} fill={`url(#${id}-forest)`} />
    {[168, 214, 262, 306, 352, 398, 446, 492, 690, 736, 784, 830, 878, 926, 972, 1018].map((x, i) =>
      <Pine key={x} x={x} y={400 + ((i * 7) % 5) * 3} scale={0.86 + ((i * 5) % 4) * 0.08} />)}
    {[[260, 402, 190], [520, 398, 170], [800, 400, 200], [1010, 398, 120]].map(([x, y, w]) =>
      <ellipse key={x} cx={x} cy={y} rx={w} ry="22" fill={`url(#${id}-mist)`} />)}
    {[148, 190, 240, 288, 330, 380, 428, 474, 710, 760, 806, 856, 902, 950, 1000].map((x, i) =>
      <Pine key={x} x={x} y={436 + ((i * 3) % 4) * 3} scale={0.96 + ((i * 3) % 4) * 0.09} />)}
    {[[300, 440, 210], [560, 438, 130], [850, 440, 210]].map(([x, y, w]) =>
      <ellipse key={x} cx={x} cy={y} rx={w} ry="17" fill={`url(#${id}-mist)`} />)}

    {/* Down the hillside: terraces, the river, the windy meadow. */}
    <path d={`${curve([[0, 512], [160, 494], [340, 500], [560, 492], [760, 506], [960, 494], [1200, 508]])}V700H0Z`} fill={`url(#${id}-ground)`} />
    <Terraces id={id} />
    <Tree x={552} y={534} scale={0.62} />

    {/* The village and its paddies. */}
    <path d={`${curve([[0, 618], [200, 612], [420, 618], [640, 610], [840, 606], [1000, 612], [1200, 606]])}V770H0Z`} fill={`url(#${id}-ground)`} />
    <path className="map-river-bank" d="M604 494C640 520 566 548 574 590C584 634 520 668 470 770H664C660 706 700 660 676 606C658 566 690 528 626 494Z" />
    <path d="M608 494C646 522 574 548 582 590C592 636 532 668 486 770H650C648 704 688 660 666 606C648 566 680 528 622 494Z" fill={`url(#${id}-water)`} />
    <path className="scenery-glint" d="M612 524h18m-26 34h26m-18 38h30m-46 74h38m-50 28h26m34 10h30m-78 28h44" />
    <path className="map-flecks" d={flecks} />
    <Turbine x={736} y={606} height={72} turn={14} />
    <Turbine x={824} y={582} height={50} turn={52} />
    <Turbine x={930} y={608} height={76} turn={86} />
    <Turbine x={1010} y={584} height={52} turn={30} />
    <Kite x={782} y={540} turn={14} />
    <Kite x={880} y={530} turn={-10} />
    <Tree x={700} y={614} scale={0.7} />
    <House x={84} y={616} scale={0.92} />
    <Areca x={134} y={618} height={66} />
    <Areca x={150} y={620} height={48} />
    <House x={204} y={620} scale={1.05} />
    <Tree x={260} y={618} scale={0.96} />
    <House x={432} y={622} scale={0.9} />
    <Areca x={478} y={622} height={62} />
    <Tree x={512} y={624} scale={0.88} />
    <Tree x={20} y={622} scale={1.05} />
    {[
      "M-10 678L150 672L132 704L-10 708Z", "M160 672L318 676L306 708L142 704Z", "M328 676L470 674L446 706L316 708Z",
      "M-10 714L128 710L104 752L-10 756Z", "M138 710L304 714L288 756L114 752Z", "M314 714L442 712L414 754L298 756Z",
    ].map((d, i) => <g key={d}>
      <path className="scenery-dyke" d={d} transform="translate(0 3)" />
      <path d={d} fill={`url(#${id}-${i % 2 ? "rice" : "water"})`} />
    </g>)}
    <path className="scenery-shoots scenery-shoots--1" d={Array.from({ length: 78 }, (_, i) => {
      const plot = [[170, 682], [18, 720], [326, 720]][i % 3];
      const n = Math.floor(i / 3);
      return `M${plot[0] + (n % 9) * 13 - Math.floor(n / 9) * 5} ${plot[1] + Math.floor(n / 9) * 11}q-1-5-4-8m4 8q0-6 3-9`;
    }).join("")} />
    <path className="scenery-glint" d="M30 688h36m300 2h40m-210 38h44m60 14h26" />
    <path className="map-stems" d={dots(120, 700, 668, 480, 84).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}v8`).join("")} />
    <g className="map-flowers">
      {dots(120, 700, 668, 480, 84).map(([x, y], i) => <circle key={i} className={`map-flower map-flower--${i % 3}`} cx={x} cy={y} r={2 + ((y - 672) / 78) * 1.6} />)}
    </g>

    {/* The bridge stands in the river; the line crosses it. */}
    <path className="map-bridge-pier" d="M560 646H574V676H560ZM616 646H630V690H616ZM672 646H686V672H672Z" />
    <Track />
    <path className="map-bridge" d="M548 628L572 600H674L698 628M572 600V628M606 600V628M640 600V628M674 600V628M572 600L606 628M606 628L640 600M640 600L674 628" />
    {mapStops.map((stop) => <StationHut key={stop.x} x={stop.x} y={stop.y - 6} />)}
    <TunnelMountain id={id} side="right" />
    <TunnelMountain id={id} side="left" />
  </g>;
});

/** One stop of the map at postcard size. `art` is the id of a MapArt on the page. */
export function StopPostcard({ art, stop, painted }: { art: string; stop: number; painted: boolean }) {
  return <svg className={painted ? "stop-postcard" : "stop-postcard stop-postcard--paper"} viewBox={stopViews[stop]} aria-hidden="true">
    <use href={`#${art}`} />
  </svg>;
}
