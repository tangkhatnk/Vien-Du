import { JourneyBackdrop } from "./JourneyScenery";

/** What the learner keeps on the sill of the first window. */
function WindowDecor({ decor }: { decor: string }) {
  if (decor === "books") {
    return (
      <g className="carriage-decor">
        <rect x="112" y="88" width="38" height="8" rx="1.5" fill="var(--art-train)" />
        <rect x="116" y="80" width="32" height="8" rx="1.5" fill="var(--art-ink)" />
        <rect x="113" y="72" width="34" height="8" rx="1.5" fill="var(--art-tree)" />
        <path d="M156 96 L165 64 L171 66 L162 96Z" fill="var(--art-roof)" />
      </g>
    );
  }
  if (decor === "stars") {
    // A string of paper stars hung across the window.
    const hung = [[116, 58], [134, 66], [152, 70], [170, 64]] as const;
    return (
      <g className="carriage-decor">
        <path d="M100 44 Q142 76 184 44" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
        {hung.map(([x, y], i) => (
          <path
            key={x}
            fill={i % 2 ? "var(--art-train)" : "var(--art-ink)"}
            d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2}Z`}
          />
        ))}
      </g>
    );
  }
  return (
    <g className="carriage-decor">
      <path d="M142 82 C140 70 128 66 120 68 C126 72 132 76 140 82Z" fill="var(--art-tree)" />
      <path d="M142 82 C144 68 154 60 164 62 C158 68 152 74 144 82Z" fill="var(--art-tree)" />
      <path d="M142 82 C141 70 143 58 148 50 C150 60 148 72 143 82Z" fill="var(--art-tree-deep)" />
      <path d="M128 96 L131 82 H153 L156 96Z" fill="var(--art-roof)" />
    </g>
  );
}

export function SceneFallback({
  color = "#398575",
  fog = false,
  fogStrength = 1,
  compact = false,
  decor = "plant",
}: {
  color?: string;
  fog?: boolean;
  fogStrength?: number;
  compact?: boolean;
  decor?: string;
}) {
  return (
    <svg
      className={`train-scene ${compact ? "compact" : ""}`}
      viewBox="0 0 960 360"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={
        fog
          ? "Toa tàu giữa làn sương, đang chờ bạn quay lại"
          : "Toa tàu của bạn đỗ giữa đồng lúa, sau lưng là núi đá vôi"
      }
    >
      <JourneyBackdrop />
      <rect y="306" width="960" height="60" fill="var(--art-land-dark)" />
      <rect y="322" width="960" height="14" fill="var(--art-ballast)" />
      <path d={Array.from({ length: 33 }, (_, i) => `M${i * 30 + 4} 327h17`).join("")} stroke="var(--art-sleeper)" strokeWidth="6" />
      <path d="M0 321H960" stroke="var(--art-rail)" strokeWidth="5" />
      <g transform="translate(326 124)">
        <path d="M-26 164H329" stroke="var(--art-ink)" strokeWidth="9" />
        <rect width="303" height="160" rx="20" fill={color} />
        <path d="M0 34V20Q0 0 20 0H283Q303 0 303 20V34Z" fill="var(--art-ink)" opacity=".28" />
        <path d="M0 126H303" stroke="var(--art-cream)" strokeWidth="9" />
        <rect x="24" y="44" width="50" height="104" rx="7" fill="var(--art-ink)" opacity=".22" />
        <rect x="32" y="52" width="34" height="42" rx="5" fill="var(--art-glass)" />
        <rect x="98" y="44" width="88" height="58" rx="8" fill="var(--art-glass)" />
        <rect x="200" y="44" width="80" height="58" rx="8" fill="var(--art-glass)" />
        <path d="M240 44v58" stroke={color} strokeWidth="5" />
        <WindowDecor decor={decor} />
        {[62, 241].map((x) => (
          <g key={x}>
            <path d={`M${x - 44} 164h88l-9 16h-70Z`} fill="var(--art-ink)" />
            {[-22, 22].map((wheel) => (
              <g key={wheel}>
                <circle cx={x + wheel} cy="178" r="16" fill="var(--art-ink)" stroke="var(--art-rail)" strokeWidth="4" />
                <circle cx={x + wheel} cy="178" r="4" fill="var(--art-rail)" />
              </g>
            ))}
          </g>
        ))}
      </g>
      {fog && <rect width="960" height="360" fill="var(--art-fog)" opacity={.78 * fogStrength} />}
    </svg>
  );
}
