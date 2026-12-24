import { useId, type ReactNode } from "react";
import { stations } from "./adventureFormat";
import { JourneyBackdrop, JourneyScenery } from "./JourneyScenery";
import { StopPostcard } from "./MapArt";

/** What the learner keeps on the window sill, standing on y = 0. */
function SillDecor({ id, decor }: { id: string; decor: string }) {
  if (decor === "books") {
    return <g className="cabin-decor">
      <ellipse className="cabin-shadow" cx="44" cy="1" rx="60" ry="4" />
      {[[0, 78, 15, "train"], [5, 68, 12, "cream"], [2, 72, 14, "tree-deep"]].map(([x, width, tall, paint], i) => {
        const y = [-15, -27, -41][i];
        return <g key={y} transform={`translate(${x} ${y})`}>
          <rect width={width} height={tall} rx="2" fill={`var(--art-${paint})`} />
          <path className="cabin-lit" d={`M2 1.5H${Number(width) - 2}`} />
          <path fill="var(--art-brass)" d={`M8 0h3v${tall}h-3ZM${Number(width) - 12} 0h3v${tall}h-3Z`} />
          <path className="cabin-dim" d={`M0 ${Number(tall) - 3}H${width}V${tall}H0Z`} />
        </g>;
      })}
      <g transform="translate(88 0) rotate(14)">
        <rect y="-54" width="13" height="54" rx="1.5" fill="var(--art-brass)" />
        <path className="cabin-dim" d="M9-54h4V0H9Z" />
        <path fill="var(--art-cream)" d="M2.5-46h6v12h-6Z" />
      </g>
      {/* An apple on top. */}
      <path fill="var(--art-train)" d="M36-42C26-41 24-54 31-57C34-58 35-56 37-56C39-56 41-58 44-57C50-54 47-41 38-42Z" />
      <path fill="none" stroke="var(--art-bark)" strokeWidth="1.8" strokeLinecap="round" d="M37-56q0-5 3-7" />
      <path fill="var(--art-tree-lit)" d="M39-59q6-5 10-1q-6 4-10 1Z" />
    </g>;
  }
  if (decor === "stars") {
    return <g className="cabin-decor">
      <path fill="none" stroke="var(--art-iron)" strokeWidth="1.6" d="M-104-214Q-20-150 60-196T244-214" />
      {[[-66, -190], [-22, -177], [24, -180], [70, -199], [120, -212], [170, -211], [212, -209]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}>
        <path stroke="var(--art-iron)" strokeWidth="1.2" d="M0 0v13" />
        <circle className="cabin-lamplight" cy="25" r="30" fill={`url(#${id}-pool)`} />
        <g transform={`translate(0 25) rotate(${i % 2 ? 7 : -6})`} fill={`var(--art-${["lamp", "train", "cream"][i % 3]})`}>
          <path d="M0-13L3.8-4.2L13.3-3.4L6.1 2.9L8.2 12.2L0 7.2L-8.2 12.2L-6.1 2.9L-13.3-3.4L-3.8-4.2Z" />
          <path className="cabin-dim" d="M0-13V0L-13.3-3.4L-3.8-4.2ZM0 0L8.2 12.2L0 7.2ZM0 0L13.3-3.4L6.1 2.9Z" />
        </g>
      </g>)}
    </g>;
  }
  return <g className="cabin-decor">
    <ellipse className="cabin-shadow" cx="46" cy="1" rx="40" ry="4" />
    {/* A monstera in a clay pot. */}
    <path fill="none" stroke="var(--art-tree)" strokeWidth="2.6" strokeLinecap="round" d="M42-32Q30-54 8-62M43-32Q40-66 34-84M45-32Q56-62 74-76M46-32Q66-46 88-44" />
    <path fill="var(--art-tree-deep)" d="M8-62C-14-54-24-66-22-82C-6-88 10-80 8-62ZM34-84C18-94 18-112 30-122C46-114 48-96 34-84Z" />
    <path fill="var(--art-tree)" d="M74-76C68-94 78-108 94-110C104-96 94-78 74-76ZM88-44C94-60 110-64 122-54C120-38 102-32 88-44Z" />
    <path fill="var(--art-tree-lit)" d="M34-84C30-98 28-110 30-122C46-114 48-96 34-84ZM74-76C80-88 88-100 94-110C104-96 94-78 74-76ZM8-62C0-70-10-78-22-82C-6-88 10-80 8-62ZM88-44C98-48 112-52 122-54C120-38 102-32 88-44Z" />
    <path fill="none" stroke="var(--art-tree-deep)" strokeWidth="1.3" opacity=".5" d="M34-88V-116M76-79L92-106M3-65L-18-80M92-45L118-53" />
    <path fill="var(--art-roof)" d="M18-32H72L66-4Q65 0 61 0H29Q25 0 24-4Z" />
    <path className="cabin-dim" d="M52-32H72L66-4Q65 0 61 0H48Z" />
    <path fill="var(--art-roof)" d="M14-38H76V-29H14Z" />
    <path className="cabin-lit" d="M16-36.5H74" />
  </g>;
}

/** One half of the curtains, gathered by a tie. Drawn for the left, mirrored for the right. */
function Curtain({ id, x, flip }: { id: string; x: number; flip?: boolean }) {
  return <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    <path fill={`url(#${id}-cloth)`} d="M-26 60H72C74 116 62 172 26 206C20 212 22 222 28 232C38 256 42 284 42 312H-26Z" />
    <path className="cabin-fold" d="M-12 62C-10 140-14 220-12 310M6 62C10 130 2 180 0 208C2 250 6 280 6 310M26 62C30 120 18 174 10 206C16 240 24 280 26 310M46 62C50 116 36 170 18 204M62 62C62 110 48 164 24 202" />
    <path fill="var(--art-brass)" d="M-26 202C-6 212 12 212 29 203L30 213C12 223-8 222-26 212Z" />
  </g>;
}

/**
 * Inside the learner's own carriage: their colour on the walls, their things on the
 * sill, and a postcard on the wall for every stop they have reached.
 */
export function CarriageInterior({ color = "#398575", decor = "plant", station = 0, coast = false, sessions = 0, art }: {
  color?: string;
  decor?: string;
  /** Index of the furthest stop reached. */
  station?: number;
  coast?: boolean;
  sessions?: number;
  /** Id of the MapArt on this page that the postcards are cut from. */
  art: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <svg
    className="cabin"
    viewBox="0 0 1160 520"
    role="img"
    aria-label={`Bên trong toa của bạn: cửa sổ nhìn ra ${coast ? "bờ biển" : "đồng lúa"}, bàn học, và ${station + 1} trên ${stations.length} bưu thiếp ga đã dán trên vách`}
  >
    <defs>
      <linearGradient id={`${id}-wall`} x2="0" y2="1">
        <stop className="cabin-wall-high" /><stop className="cabin-wall-low" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-wood`} x2="0" y2="1">
        <stop className="cabin-wood-lit" /><stop className="cabin-wood-deep" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-cloth`}>
        <stop className="cabin-cloth-lit" /><stop className="cabin-cloth" offset=".5" /><stop className="cabin-cloth-deep" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-seat`} x2="0" y2="1">
        <stop className="cabin-seat-lit" /><stop className="cabin-seat-deep" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-floor`} x2="0" y2="1">
        <stop className="cabin-floor-far" /><stop className="cabin-floor-near" offset="1" />
      </linearGradient>
      <linearGradient id={`${id}-cone`} x2="0" y2="1">
        <stop className="cabin-glow" stopOpacity=".62" /><stop className="cabin-glow" offset="1" stopOpacity=".06" />
      </linearGradient>
      <radialGradient id={`${id}-pool`}>
        <stop className="cabin-glow" stopOpacity=".5" /><stop className="cabin-glow" offset="1" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${id}-paper`} width="28" height="28" patternUnits="userSpaceOnUse">
        <path className="cabin-paper" d="M14 5C17 8 17 11 14 14C11 11 11 8 14 5ZM14 14C18 13 21 15 21 18C17 19 14 17 14 14ZM14 14C10 13 7 15 7 18C11 19 14 17 14 14ZM0 26v2M28 26v2" />
      </pattern>
    </defs>

    {/* Wall, cornice and the wooden panels below. */}
    <rect width="1160" height="350" fill={color} />
    <rect width="1160" height="350" fill={`url(#${id}-paper)`} />
    <rect width="1160" height="350" fill={`url(#${id}-wall)`} />
    <path fill={`url(#${id}-wood)`} d="M0 0H1160V26H0ZM0 336H1160V452H0Z" />
    <path className="cabin-brass-line" d="M0 28.5H1160" />
    <path className="cabin-dim" d="M0 30H1160V38H0ZM0 446H1160V452H0Z" />
    <path className="cabin-lit" d="M0 337.5H1160" />
    {[14, 206, 398, 590, 782, 974].map((x) => <g key={x} transform={`translate(${x} 356)`}>
      <rect className="cabin-panel" width="172" height="78" rx="4" />
      <path className="cabin-dim" d="M0 4Q0 0 4 0H168Q172 0 172 4L166 7H7V72L0 75Z" />
      <path className="cabin-lit" d="M5 75.5H167Q169.5 75 169.5 72V7" />
    </g>)}
    <rect y="452" width="1160" height="68" fill={`url(#${id}-floor)`} />
    <path className="cabin-planks" d={Array.from({ length: 19 }, (_, i) => `M${i * 64 + 4} 452L${(i * 64 + 4 - 580) * 1.16 + 580} 520`).join("") + "M0 470H1160M0 492H1160"} />
    <path className="cabin-rug" d="M356 464H830L868 506H318Z" />
    <path className="cabin-rug-line" d="M372 470H814L842 500H344Z" />

    {/* The window, and the country going by. */}
    <rect className="cabin-shadow" x="236" y="60" width="528" height="262" rx="22" />
    <rect fill={`url(#${id}-wood)`} x="240" y="52" width="520" height="262" rx="22" />
    <rect className="cabin-brass-line" x="253" y="65" width="494" height="236" rx="13" />
    <clipPath id={`${id}-pane`}><rect x="260" y="72" width="480" height="222" rx="9" /></clipPath>
    <g clipPath={`url(#${id}-pane)`}>
      <svg x="260" y="72" width="480" height="222" viewBox="176 92 480 222" preserveAspectRatio="xMidYMid slice">
        <JourneyBackdrop coast={coast} />
        <JourneyScenery coast={coast} />
      </svg>
      <path className="cabin-shine" d="M306 294L402 72H452L356 294ZM474 294L570 72H588L492 294Z" />
      <path className="cabin-dim" d="M260 72H740V80H260Z" />
    </g>
    <path className="cabin-mullion" d="M500 72V294" />
    <path className="cabin-lit" d="M497 74V292" />
    <path className="cabin-rod" d="M206 52H794" />
    <circle fill="var(--art-brass)" cx="204" cy="52" r="7" />
    <circle fill="var(--art-brass)" cx="796" cy="52" r="7" />
    <Curtain id={id} x={240} />
    <Curtain id={id} x={760} flip />
    <path className="cabin-dim" d="M218 326H782V336H218Z" />
    <rect fill={`url(#${id}-wood)`} x="212" y="310" width="576" height="18" rx="4" />
    <path className="cabin-lit" d="M215 312H785" />
    <g transform="translate(306 311)"><SillDecor id={id} decor={decor} /></g>

    {/* Luggage up on the rack, one more piece after the first trip. */}
    <path className="cabin-shadow" d="M22 142H190V150H22Z" />
    <path className="cabin-rack" d="M16 134H192M34 134v22M174 134v22M16 122H192" />
    <g transform="translate(28 78)">
      <path fill="none" stroke="var(--art-bark)" strokeWidth="5" d="M30 4V-5Q30-9 34-9H52Q56-9 56-5V4" />
      <rect width="86" height="54" y="2" rx="7" fill="var(--art-roof)" />
      <path className="cabin-dim" d="M0 40H86V49Q86 56 79 56H7Q0 56 0 49Z" />
      <path fill="var(--art-bark)" d="M14 2h8v54h-8ZM64 2h8v54h-8Z" />
      <path fill="var(--art-brass)" d="M12 24h12v9H12ZM62 24h12v9H62Z" />
      <path className="cabin-lit" d="M7 4H79" />
    </g>
    {sessions > 0 && <g transform="translate(122 96)">
      <rect width="60" height="38" rx="5" fill="var(--art-lamp)" />
      <path className="cabin-dim" d="M0 27H60V33Q60 38 55 38H5Q0 38 0 33Z" />
      <path fill="none" stroke="var(--art-bark)" strokeWidth="3.6" d="M21 1V-5H39V1" />
      <path fill="var(--art-train)" d="M8 9L22 6L24 16L10 19Z" />
      <circle cx="42" cy="17" r="7" fill="var(--art-hill-mid)" />
      <path className="cabin-lit" d="M5 1.5H55" />
    </g>}

    {/* The bench: buttoned back, linen headrest, a cushion. */}
    <ellipse className="cabin-shadow" cx="114" cy="474" rx="126" ry="10" />
    <path fill={`url(#${id}-seat)`} d="M20 222Q20 196 46 196H172Q198 196 198 222V396H20Z" />
    <path className="cabin-fold cabin-fold--seat" d="M65 200V390M109 198V390M153 200V390M22 262Q44 254 65 262T109 262 153 262 196 262M22 318Q44 310 65 318T109 318 153 318 196 318" />
    <path className="cabin-buttons" d="M65 262h.1M109 262h.1M153 262h.1M65 318h.1M109 318h.1M153 318h.1" />
    <path className="cabin-lit" d="M32 202Q38 198 48 198H170Q180 198 186 202" />
    <path fill="var(--art-cream)" d="M52 194H166V232Q159 238 152 232T138 232 124 232 110 232 96 232 82 232 68 232 52 232Z" />
    <path className="cabin-dim" d="M52 194H166V199H52Z" />
    <path fill={`url(#${id}-seat)`} d="M8 392Q8 380 20 380H212Q226 380 226 394V424H8Z" />
    <path className="cabin-lit" d="M18 382.5H214" />
    <path className="cabin-dim" d="M8 412H226V424H8Z" />
    <path fill={`url(#${id}-wood)`} d="M8 424H226V436H8ZM20 436H34L31 474H23ZM200 436H214L211 474H203Z" />
    <path fill={`url(#${id}-wood)`} d="M190 344H224Q234 344 234 354V360H190ZM214 360H226V384H214Z" />
    <g transform="translate(66 356) rotate(-10)">
      <rect x="-30" y="-30" width="62" height="56" rx="11" fill="var(--art-lamp)" />
      <path className="cabin-dim" d="M-30 12Q0 20 32 12V15Q32 26 21 26H-19Q-30 26-30 15Z" />
      <path fill="var(--art-train)" d="M1-16L6-5L18-4L9 4L12 15L1 9L-10 15L-7 4L-16-4L-4-5Z" />
    </g>

    {/* The desk under the window: lamp, open notebook, a glass of tea. */}
    <ellipse className="cabin-shadow" cx="560" cy="482" rx="222" ry="10" />
    <path fill={`url(#${id}-wood)`} d="M392 400H408L404 480H396ZM712 400H728L724 480H716Z" />
    <rect fill={`url(#${id}-wood)`} x="398" y="398" width="324" height="26" />
    <path className="cabin-dim" d="M398 398H722V405H398Z" />
    <path className="cabin-panel" d="M480 406H640V420H480Z" />
    <circle fill="var(--art-brass)" cx="560" cy="413" r="3.5" />
    <rect fill={`url(#${id}-wood)`} x="372" y="384" width="376" height="15" rx="4" />
    <path className="cabin-lit" d="M376 386H744" />
    <ellipse className="cabin-lamplight" cx="560" cy="386" rx="150" ry="26" fill={`url(#${id}-pool)`} />
    <path className="cabin-lamplight" d="M612 300L478 385H716L664 300Z" fill={`url(#${id}-cone)`} />
    <ellipse className="cabin-shadow" cx="522" cy="385" rx="66" ry="3.5" />
    <path fill="var(--art-train-deep)" d="M456 378Q490 372 522 379Q554 372 588 378L590 385H454Z" />
    <path fill="var(--art-cream)" d="M460 374Q490 362 522 374V381Q490 372 460 380ZM522 374Q554 362 584 374V380Q554 372 522 381Z" />
    <path className="cabin-ink-line" d="M470 373.5q22-7 42 0M532 373.5q22-7 42 0" />
    <path fill="var(--art-train)" d="M560 364L598 377L597 380L559 367Z" />
    <path fill="var(--art-cream)" d="M598 377L604 380.5L597 380Z" />
    <g transform="translate(420 384)">
      <ellipse className="cabin-shadow" cx="2" cy="1" rx="22" ry="3" />
      <path fill="var(--art-glass)" opacity=".75" d="M-11-38H13L11-2H-9Z" />
      <path fill="var(--art-roof)" opacity=".85" d="M-10.5-29H12.5L11-2H-9Z" />
      <path fill="var(--art-brass)" d="M-12-20H14L12.5 0H-10.5ZM14-18Q24-18 23-9T13-3V-7Q18-7 18.5-11T14-14Z" />
      <path className="cabin-steam" d="M-4-44q-5-7 0-13t0-13M7-44q-5-7 0-13t0-13" />
    </g>
    <g transform="translate(686 384)">
      <ellipse className="cabin-shadow" cx="0" cy="1" rx="34" ry="3.5" />
      <path fill="var(--art-brass)" d="M-24 0Q-24-8-10-9H10Q24-8 24 0Z" />
      <path fill="none" stroke="var(--art-brass)" strokeWidth="5" strokeLinecap="round" d="M0-8V-52Q0-90-30-92" />
      <path fill="var(--art-tree-deep)" d="M-84-76Q-80-104-48-104T-12-76Z" />
      <path fill="var(--art-tree-lit)" opacity=".5" d="M-76-82Q-70-99-50-100Q-62-94-64-82Z" />
      <path fill="var(--art-lamp)" d="M-82-76H-14Q-20-70-48-70T-82-76Z" />
      <path stroke="var(--art-brass)" strokeWidth="1.4" d="M-20-76v18" />
      <circle fill="var(--art-brass)" cx="-20" cy="-56" r="2.2" />
    </g>

    {/* The postcard wall: one frame for each stop on the line. */}
    <g className="cabin-cards">
      <path className="cabin-string" d="M826 84Q900 104 980 92T1144 82M826 212Q900 232 980 220T1144 210" />
      {stations.map((name, i) => {
        const reached = i <= station;
        const x = i < 3 ? 830 + i * 108 : 884 + (i - 3) * 112;
        const y = i < 3 ? [99, 101, 95][i] : [227, 222][i - 3];
        return <g key={name} transform={`translate(${x} ${y}) rotate(${[-3, 2, -1.5, 2.5, -2][i]} 48 0)`}>
          {reached && <rect className="cabin-shadow" x="3" y="4" width="96" height="80" rx="2" />}
          <rect className={reached ? "cabin-card" : "cabin-card cabin-card--empty"} width="96" height="80" rx="2" />
          {reached && <svg x="5" y="5" width="86" height="58" viewBox="0 0 330 208" preserveAspectRatio="xMidYMid slice"><StopPostcard art={art} stop={i} painted /></svg>}
          <text className="cabin-card__number" x="48" y={reached ? 75 : 48} textAnchor="middle">{reached ? `Ga ${i + 1}` : "?"}</text>
          <path className="cabin-peg" d="M44-9h8v17h-8Z" />
        </g>;
      })}
    </g>

    {/* A low cabinet under the cards: books and the travelling clock. */}
    <ellipse className="cabin-shadow" cx="986" cy="480" rx="150" ry="9" />
    <path fill={`url(#${id}-wood)`} d="M852 378H1120V474H852Z" />
    <path className="cabin-panel" d="M864 392H980V462H864ZM992 392H1108V462H992Z" />
    <path className="cabin-lit" d="M864 461H980M992 461H1108" />
    <path className="cabin-dim" d="M852 378H1120V386H852Z" />
    <circle fill="var(--art-brass)" cx="972" cy="427" r="3.5" />
    <circle fill="var(--art-brass)" cx="1000" cy="427" r="3.5" />
    <rect fill={`url(#${id}-wood)`} x="844" y="368" width="284" height="12" rx="3" />
    <path className="cabin-lit" d="M847 370H1125" />
    {[["train", 13, 42], ["cream", 9, 36], ["tree", 14, 46], ["brass", 10, 40], ["hill-mid", 12, 44], ["roof", 9, 34]].reduce<{ x: number; nodes: ReactNode[] }>(
      ({ x, nodes }, [paint, width, tall]) => ({
        x: x + Number(width) + 1,
        nodes: [...nodes, <g key={x} transform={`translate(${x} ${368 - Number(tall)})`}>
          <rect width={width} height={tall} rx="1.5" fill={`var(--art-${paint})`} />
          <path className="cabin-dim" d={`M${Number(width) - 3} 0h3v${tall}h-3ZM0 7h${width}v2.5H0Z`} />
        </g>],
      }), { x: 866, nodes: [] }).nodes}
    <g transform="translate(1064 368)">
      <path fill={`url(#${id}-wood)`} d="M-28 0V-26Q-28-52 0-52T28-26V0Z" />
      <circle fill="var(--art-brass)" cy="-25" r="19" />
      <circle fill="var(--art-cream)" cy="-25" r="16" />
      <path stroke="var(--art-plate-ink)" strokeWidth="2" strokeLinecap="round" fill="none" d="M0-25V-36M0-25L8-21" />
      <path className="cabin-lit" d="M-20-39Q-12-50 0-50" />
    </g>

    {/* Afternoon sun through the window; at night the lamp takes over. */}
    <path className="cabin-sun" d="M286 330L500 330L604 520H330ZM524 330H728L880 520H640Z" />
    <rect className="cabin-night" width="1160" height="520" />
    <ellipse className="cabin-lamplight" cx="620" cy="360" rx="330" ry="170" fill={`url(#${id}-pool)`} />
  </svg>;
}
