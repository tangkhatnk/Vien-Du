import { useId } from "react";

const stars = [
  [42, 38], [118, 72], [176, 24], [248, 58], [322, 30], [402, 66], [468, 22], [540, 52],
  [612, 34], [688, 18], [842, 40], [904, 76], [86, 118], [566, 104], [930, 22], [362, 112],
] as const;

/** What sits in the first window, drawn as a silhouette against the lamplight. */
function WindowDecor({ decor }: { decor: string }) {
  if (decor === "books") {
    return (
      <g className="carriage-decor" fill="#13233a">
        <rect x="112" y="88" width="38" height="8" rx="1.5" />
        <rect x="116" y="80" width="32" height="8" rx="1.5" />
        <rect x="113" y="72" width="34" height="8" rx="1.5" />
        <path d="M156 96 L165 64 L171 66 L162 96Z" />
      </g>
    );
  }
  if (decor === "stars") {
    // A string of paper stars hung across the window.
    const hung = [[116, 58], [134, 66], [152, 70], [170, 64]] as const;
    return (
      <g className="carriage-decor" fill="#13233a">
        <path d="M100 44 Q142 76 184 44" fill="none" stroke="#13233a" strokeWidth="1.5" />
        {hung.map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2}Z`} />
        ))}
      </g>
    );
  }
  return (
    <g className="carriage-decor" fill="#13233a">
      <path d="M128 96 L131 82 H153 L156 96Z" />
      <path d="M142 82 C140 70 128 66 120 68 C126 72 132 76 140 82Z" />
      <path d="M142 82 C144 68 154 60 164 62 C158 68 152 74 144 82Z" />
      <path d="M142 82 C141 70 143 58 148 50 C150 60 148 72 143 82Z" />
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
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const lit = `url(#${id}-lamp)`;
  return (
    <svg
      className={`train-scene ${compact ? "compact" : ""}`}
      viewBox="0 0 960 360"
      role="img"
      aria-label={
        fog
          ? "Toa tàu giữa làn sương đêm, đang chờ bạn quay lại"
          : "Toa tàu sáng đèn đỗ giữa ruộng lúa và núi đá dưới trăng"
      }
    >
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor="#0d1828" />
          <stop offset="1" stopColor="#274a74" />
        </linearGradient>
        <linearGradient id={`${id}-lamp`} x2="0" y2="1">
          <stop stopColor="#ffd98a" />
          <stop offset="1" stopColor="#f2b544" />
        </linearGradient>
        <linearGradient id={`${id}-spill`} x2="0" y2="1">
          <stop stopColor="#f2b544" stopOpacity=".42" />
          <stop offset="1" stopColor="#f2b544" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="960" height="360" fill={`url(#${id}-sky)`} />
      <g fill="#f4efe2">
        {stars.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} opacity={i % 2 ? .5 : .8} />)}
      </g>
      <circle cx="770" cy="84" r="64" fill="#f4efe2" opacity=".06" />
      <circle cx="770" cy="84" r="30" fill="#f4efe2" />
      {/* Limestone towers, far then near, in the shape of the karst country. */}
      <path
        d="M0 214 C20 150 44 140 58 170 C70 120 96 108 112 150 C122 176 136 184 150 214 Z M610 214 C626 160 650 132 670 150 C684 108 712 98 730 136 C744 164 760 168 772 150 C790 120 820 126 836 168 C846 190 860 200 880 214 Z M880 214 C892 168 918 150 940 164 C950 150 960 152 960 152 V214Z"
        fill="#1d3b4c"
      />
      <path
        d="M0 250 C24 206 52 196 72 222 C88 182 118 172 138 206 C150 226 168 236 190 250 Z M700 250 C720 210 744 196 764 214 C778 186 806 180 824 206 C840 228 862 236 890 250 Z M890 250 C904 222 930 210 960 220 V250Z"
        fill="#183449"
      />
      <rect y="250" width="960" height="110" fill="#10263d" />
      <path d="M0 268H960M0 292H960" stroke="#22444f" strokeWidth="2" />
      <path d="M128 250V268M402 268V292M676 250V268M858 268V292" stroke="#22444f" strokeWidth="2" />
      {/* Moonlight on the flooded paddies. */}
      <path d="M736 262h68M750 276h40M726 300h90M744 316h52" stroke="#f4efe2" strokeWidth="2" strokeLinecap="round" opacity=".35" />
      <path d="M0 334H960" stroke="#0b1520" strokeWidth="10" />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${i * 33 + 6} 330v12`} stroke="#2a3a4c" strokeWidth="6" />
      ))}
      <path d="M0 328H960" stroke="#8fa6c0" strokeWidth="3" />
      <g transform="translate(310 133)">
        {/* Lamplight from the windows falls on the paddy below. */}
        <path d="M98 102 H186 L206 196 H78Z M200 102 H288 L308 196 H180Z" fill={`url(#${id}-spill)`} />
        <path d="M-12 166H315" stroke="#0b1520" strokeWidth="8" />
        <rect x="0" y="10" width="303" height="157" rx="16" fill={color} />
        <rect x="0" y="10" width="303" height="157" rx="16" fill="#050b14" opacity=".12" />
        <rect x="-8" y="0" width="319" height="22" rx="11" fill="#13233a" />
        <path d="M6 4h291" stroke="#c9d6e6" strokeWidth="1.5" strokeLinecap="round" opacity=".35" />
        <rect x="17" y="34" width="62" height="112" rx="7" fill="#050b14" opacity=".2" />
        <rect x="26" y="44" width="44" height="42" rx="5" fill={lit} stroke="#13233a" strokeWidth="4" />
        <rect x="98" y="36" width="88" height="66" rx="8" fill={lit} stroke="#13233a" strokeWidth="4" />
        <rect x="200" y="36" width="88" height="66" rx="8" fill={lit} stroke="#13233a" strokeWidth="4" />
        <path d="M244 38v62" stroke="#13233a" strokeWidth="3" />
        <path d="M204 92h80M102 92h80" stroke="#13233a" strokeWidth="2" opacity=".35" />
        <WindowDecor decor={decor} />
        <rect x="0" y="118" width="303" height="6" fill="#13233a" opacity=".35" />
        <text
          x="200"
          y="148"
          fill="#f4efe2"
          fontFamily="var(--font-sign)"
          fontSize="16"
          fontWeight="800"
          letterSpacing="4"
        >
          VIỄN DU
        </text>
        {[55, 250].map((x) => (
          <g key={x}>
            <circle cx={x} cy="174" r="21" fill="#0b1520" />
            <circle cx={x} cy="174" r="17" fill="none" stroke="#6d87a0" strokeWidth="2" />
            <circle cx={x} cy="174" r="5" fill="#8fa6c0" />
          </g>
        ))}
      </g>
      {fog && <rect width="960" height="360" fill="#4a6683" opacity={.67 * fogStrength} />}
    </svg>
  );
}
