import "./trainArt.css";

/**
 * The train, drawn once for the scene and the route map. Everything stands on the
 * rail at y = 0 and faces right. `paint` is the id prefix of a TrainPaint on the page.
 */
export function TrainPaint({ id }: { id: string }) {
  return <defs>
    {/* Light from above: works over any livery colour, so carriages keep their own. */}
    <linearGradient id={`${id}-shade`} x2="0" y2="1">
      <stop stopColor="#fff" stopOpacity=".34" />
      <stop offset=".16" stopColor="#fff" stopOpacity=".1" />
      <stop offset=".5" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity=".34" />
    </linearGradient>
    <linearGradient id={`${id}-roof`} x2="0" y2="1">
      <stop className="train-roof-lit" />
      <stop className="train-roof-deep" offset="1" />
    </linearGradient>
    <linearGradient id={`${id}-glass`} x2=".35" y2="1">
      <stop className="train-glass-lit" />
      <stop className="train-glass-deep" offset="1" />
    </linearGradient>
    <linearGradient id={`${id}-beam`}>
      <stop className="train-beam-stop" stopOpacity=".55" />
      <stop className="train-beam-stop" offset="1" stopOpacity="0" />
    </linearGradient>
    <radialGradient id={`${id}-contact`}>
      <stop stopColor="#000" stopOpacity=".42" />
      <stop offset="1" stopColor="#000" stopOpacity="0" />
    </radialGradient>
  </defs>;
}

function Bogie({ x }: { x: number }) {
  return <g transform={`translate(${x} -8)`}>
    {[-13, 13].map((wheel) => <g key={wheel} transform={`translate(${wheel} 0)`}>
      <g className="travel-wheel">
        <circle className="train-wheel" r="7.4" />
        <circle className="train-wheel-face" r="5" />
        <path className="train-spoke" d="M-4.6 0H4.6M-2.3-4L2.3 4M2.3-4L-2.3 4" />
      </g>
      <circle className="train-hub" r="1.9" />
    </g>)}
    {/* Side frame, axle boxes and the coil springs between them. */}
    <path className="train-bogie" d="M-23-7H23L21-3.4H17L15 .5H11L9-3.4H-9L-11 .5H-15L-17-3.4H-21Z" />
    <path className="train-spring" d="M-5-3v5M-2.5-3v5M0-3v5M2.5-3v5M5-3v5" />
    <path className="train-bogie" d="M-7 2H7L6 4H-6Z" />
  </g>;
}

/** Lettering stays readable when the whole train is mirrored to run the other way. */
function Plate({ x, y, text, mirrored }: { x: number; y: number; text: string; mirrored?: boolean }) {
  return <g className="train-plate" transform={`translate(${x} ${y})${mirrored ? " scale(-1 1)" : ""}`}>
    <text textAnchor="middle" y="3">{text}</text>
  </g>;
}

export function EngineArt({ paint, mirrored }: { paint: string; mirrored?: boolean }) {
  const body = "M-67-15V-63Q-67-71-59-71H25Q36-71 41-64L49-51C64-49 74-41 76-27V-19Q76-15 72-15Z";
  return <g className="train-engine">
    <ellipse cx="0" cy="1" rx="86" ry="5" fill={`url(#${paint}-contact)`} />
    <path className="train-frame" d="M-66-17H70L66-11H-62Z" />
    {/* Fuel tank and battery boxes between the bogies. */}
    <path className="train-tank" d="M-15-13H15V-6Q15-3 12-3H-12Q-15-3-15-6Z" />
    <path className="train-seam train-seam--lit" d="M-13-9.5H13M-5-12V-4M5-12V-4" />
    <Bogie x={-41} />
    <Bogie x={43} />
    <path className="train-plough" d="M63-14H77L81-3H69Z" />
    <path className="train-seam train-seam--lit" d="M68-13l4 9M73-13l4 9" />

    {/* Roof gear stands behind the curve of the roof. */}
    <path className="train-roof-gear" d="M-58-70v-5h15v5M-36-70v-5h15v5M-10-70v-7h5v7M-2-70v-7h5v7" />
    <path className="train-horn" d="M20-72v-3h11M20-75l-4-2" />
    <path className="train-engine-body" d={body} />
    <path fill={`url(#${paint}-roof)`} d="M-67-59V-63Q-67-71-59-71H25Q36-71 41-64L44-59Z" />
    <path className="train-engine-skirt" d="M-67-25H76V-19Q76-15 72-15H-67Z" />
    {/* The cream band runs the whole side and dives round the nose. */}
    <path className="train-engine-stripe" d="M-67-41H46C58-41 67-37 75.6-29L76-25C66-31 58-32 46-32H-67Z" />
    <path className="train-pinstripe" d="M-67-44H46C58-44 66-41 73.5-35M-67-29H46C58-29 67-28 76-22" />
    <path fill={`url(#${paint}-shade)`} d={body} />

    <path className="train-seam" d="M-50-58V-16M-20-58V-16M10-59V-16M36-59V-16" />
    {/* Radiator louvres, portholes, cab. */}
    <path className="train-louvre-well" d="M-63-57H-52V-46H-63ZM-46-57H-24V-46H-46Z" />
    <path className="train-louvre" d="M-62-55h9M-62-52.5h9M-62-50h9M-62-47.5h9M-45-55h20M-45-52.5h20M-45-50h20M-45-47.5h20" />
    {[-12, 2].map((x) => <g key={x}>
      <circle className="train-trim" cx={x} cy="-52" r="5" />
      <circle cx={x} cy="-52" r="3.7" fill={`url(#${paint}-glass)`} />
    </g>)}
    <path className="train-trim" d="M16-60H31Q33-60 33-58V-46H16Z" />
    <path fill={`url(#${paint}-glass)`} d="M17.5-58.5H30.5Q31.5-58.5 31.5-57.5V-47.5H17.5Z" />
    <path className="train-trim" d="M38-62L41-62L48-50.5V-47H38Z" />
    <path fill={`url(#${paint}-glass)`} d="M39.5-60.5H40.5L46.5-50V-48.5H39.5Z" />
    <path className="train-glint" d="M20-48.5L27-58M23.5-48.5L30-57.5M40.5-52l1.5-5" />
    <path className="train-rail-handle" d="M13-42V-20M34.5-42V-20" />
    <Plate x={-35} y={-36.5} text="VD 05" mirrored={mirrored} />
    <path className="train-star" transform="translate(58 -36.5)" d="M0-4L1.2-1.2L4.2-1L1.9 .9L2.6 3.9L0 2.3L-2.6 3.9L-1.9 .9L-4.2-1L-1.2-1.2Z" />
    <path className="train-rim" d="M-65.5-64Q-65-69.5-59-69.5H25Q34-69.5 39-63M50-49.5C62-48 71-42 74-32" />
    <path className="train-step" d="M20-15v5h10v-5M20-10h10" />
    <circle className="train-lamp-ring" cx="68.5" cy="-38.5" r="4.6" />
    <circle className="train-headlamp" cx="69" cy="-38.5" r="3.2" />
    <path className="train-coupler" d="M76-13h5" />
  </g>;
}

export function CarriageArt({ paint, color, number, marked, mirrored }: {
  paint: string;
  color: string;
  number: number;
  /** Flies a pennant, for the carriage the caption names. */
  marked?: boolean;
  mirrored?: boolean;
}) {
  const body = "M-65-15V-60Q-65-68-57-68H57Q65-68 65-60V-15Z";
  return <>
    <ellipse cx="0" cy="1" rx="74" ry="5" fill={`url(#${paint}-contact)`} />
    {/* Gangway to the vehicle in front. */}
    <path className="train-bellows" d="M62-59H76V-17H62Z" />
    <path className="train-seam train-seam--lit" d="M66-58V-18M69-58V-18M72-58V-18" />
    <path className="train-coupler" d="M60-12H79" />
    <path className="train-frame" d="M-64-17H64L60-11H-60Z" />
    <path className="train-tank" d="M-14-13H2V-5H-14ZM5-13H15V-6H5Z" />
    <path className="train-seam train-seam--lit" d="M-12-9H0M7-10h6M7-8h6" />
    <Bogie x={-41} />
    <Bogie x={41} />
    <path className="train-roof-gear" d="M-44-67v-5h26v5M10-67v-3h8v3M30-67v-3h8v3" />
    <path className="overhead-car-body" d={body} fill={color} />
    <path fill={`url(#${paint}-roof)`} d="M-65-58V-60Q-65-68-57-68H57Q65-68 65-60V-58Z" />
    <path className="train-car-band" d="M-65-55H65V-31H-65Z" />
    <path className="train-pinstripe" d="M-65-27.5H65M-65-57H65" />
    <path fill={`url(#${paint}-shade)`} d={body} />
    {/* Doors at both ends, five windows between them. */}
    {[-58, 48].map((x) => <g key={x} transform={`translate(${x} 0)`}>
      <path className="train-door" d="M0-16V-52Q0-54 2-54H8Q10-54 10-52V-16Z" />
      <path fill={`url(#${paint}-glass)`} d="M2-51H8V-38H2Z" />
      <path className="train-rail-handle" d="M-1.5-42V-22M11.5-42V-22" />
      <path className="train-step" d="M0-15v5h10v-5M0-10h10" />
    </g>)}
    {[-40, -23, -6, 11, 28].map((x) => <g key={x} transform={`translate(${x} -52)`}>
      <rect className="train-trim" width="13" height="18" rx="2.4" />
      <rect x="1.3" y="1.3" width="10.4" height="15.4" rx="1.5" fill={`url(#${paint}-glass)`} />
      <path className="train-curtain" d="M1.3 1.3H5.5Q5 8 1.3 11.5ZM11.7 1.3H7.5Q8 8 11.7 11.5Z" />
      <path className="train-seam" d="M1.3 6H11.7" />
    </g>)}
    <path className="train-rim" d="M-63.5-60Q-63-66.5-57-66.5H57Q63-66.5 63.5-60" />
    <Plate x={0} y={-21} text={`TOA ${number}`} mirrored={mirrored} />
    {marked && <path className="train-pennant" d="M-52-67V-91C-46-94-42-87-31-90C-34-86-34-83-31-79C-41-76-46-84-52-80" />}
  </>;
}
