// Original drawings of the lab's equipment, matched on the name.
// Decorative: the name always appears next to the drawing.
const K = "#20252d";
const Y = "#ffc933";
const W = "#ffffff";
const G = "#b4bec9";
const D = "#3b444f";
const T = "#45e0a0";
const R = "#e2483d";
const B = "#2f6fd6";

const dots = (xs: number[], ys: number[], r: number, fill: string) =>
  xs.flatMap((x) => ys.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />));
const range = (from: number, count: number, step: number) =>
  Array.from({ length: count }, (_, i) => from + i * step);
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const drawings: { match: RegExp; tint: string; art: React.ReactNode }[] = [
  {
    match: /multimeter/i,
    tint: "#e4eaf1",
    art: (
      <>
        <path d="M54 72c0 16-32 14-32-8V34" stroke={K} strokeWidth="2.5" {...line} />
        <path d="M66 72c0 16 32 14 32-8V34" stroke={R} strokeWidth="2.5" {...line} />
        <path d="M22 34V18" stroke={K} strokeWidth="5" {...line} />
        <path d="M98 34V18" stroke={R} strokeWidth="5" {...line} />
        <path d="M22 18v-7M98 18v-7" stroke={G} strokeWidth="1.5" {...line} />
        <rect x="40" y="6" width="40" height="76" rx="7" fill="#f0b400" />
        <rect x="44" y="10" width="32" height="68" rx="4" fill={K} />
        <rect x="48" y="14" width="24" height="15" rx="2" fill="#cfe6d8" />
        <path d="M53 18v7M58 18h4v3.5h-4V25h4M66 18v7" stroke={K} strokeWidth="1.5" {...line} />
        <circle cx="60" cy="46" r="11" fill={D} />
        <path d="M60 46l5-7" stroke={Y} strokeWidth="3" {...line} />
        <circle cx="54" cy="70" r="3" fill={G} />
        <circle cx="66" cy="70" r="3" fill={R} />
      </>
    ),
  },
  {
    match: /oscilloscope/i,
    tint: "#e4eaf1",
    art: (
      <>
        <path d="M26 70v6M94 70v6" stroke={K} strokeWidth="6" {...line} />
        <rect x="10" y="16" width="100" height="56" rx="6" fill={W} />
        <rect x="16" y="22" width="58" height="44" rx="3" fill={K} />
        <path d="M16 44h58M45 22v44M30 22v44M60 22v44M16 33h58M16 55h58" stroke={D} strokeWidth=".7" />
        <path
          className="scope-trace"
          pathLength={1}
          d="M18 44c4-20 8-20 12 0s8 20 12 0 8-20 12 0 8 20 12 0l5-11"
          stroke={T}
          strokeWidth="2.2"
          {...line}
        />
        <circle cx="85" cy="31" r="6" fill={D} />
        <circle cx="101" cy="31" r="4" fill={G} />
        <circle cx="85" cy="47" r="4" fill={Y} />
        <circle cx="101" cy="47" r="4" fill="#56b7e6" />
        <circle cx="85" cy="61" r="3" fill="none" stroke={K} strokeWidth="2" />
        <circle cx="101" cy="61" r="3" fill="none" stroke={K} strokeWidth="2" />
      </>
    ),
  },
  {
    match: /arduino/i,
    tint: "#dcefec",
    art: (
      <>
        <path d="M24 17h60l12 9v44a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4z" fill="#0d7f86" />
        <rect x="12" y="25" width="20" height="16" rx="2" fill={G} />
        <rect x="14" y="52" width="16" height="13" rx="2" fill={K} />
        <rect x="42" y="20" width="42" height="5" fill={K} />
        <rect x="46" y="66" width="42" height="5" fill={K} />
        {dots(range(45, 10, 4), [22.5], 1, Y)}
        {dots(range(49, 10, 4), [68.5], 1, Y)}
        <rect x="50" y="48" width="36" height="10" rx="1" fill={K} />
        <rect x="46" y="32" width="9" height="9" rx="1" fill={K} />
        <circle cx="72" cy="36" r="2.5" fill={T} />
        <circle cx="80" cy="36" r="2.5" fill={Y} />
      </>
    ),
  },
  {
    match: /raspberry/i,
    tint: "#dcefec",
    art: (
      <>
        <rect x="16" y="16" width="82" height="58" rx="5" fill="#2c8a58" />
        {dots([21, 80], [21, 69], 2, W)}
        <rect x="28" y="18" width="46" height="7" fill={K} />
        {dots(range(31, 11, 4), [20.5, 23], 0.9, Y)}
        <rect x="42" y="34" width="20" height="20" rx="2" fill={G} />
        <rect x="68" y="36" width="9" height="14" rx="1" fill={K} />
        <rect x="84" y="24" width="22" height="13" rx="1.5" fill={G} />
        <rect x="84" y="41" width="22" height="13" rx="1.5" fill={G} />
        <rect x="84" y="58" width="22" height="12" rx="1.5" fill="#d5dbe2" />
        <rect x="28" y="66" width="12" height="11" rx="1.5" fill={G} />
        <rect x="48" y="68" width="10" height="9" rx="1.5" fill={G} />
      </>
    ),
  },
  {
    match: /esp32/i,
    tint: "#dcefec",
    art: (
      <g transform="rotate(-90 60 45)">
        <rect x="41" y="2" width="38" height="86" rx="4" fill={K} />
        <rect x="47" y="14" width="26" height="27" rx="1.5" fill={G} />
        <path d="M48 10V6h5v4h5V6h5v4h5V6h5v4" stroke={Y} strokeWidth="1.5" {...line} />
        {dots([44.5, 75.5], range(14, 14, 5), 1.4, Y)}
        <rect x="53" y="50" width="14" height="10" rx="1" fill={D} />
        <rect x="53" y="80" width="14" height="10" rx="2" fill={G} />
        <circle cx="52" cy="70" r="2.5" fill={R} />
        <circle cx="68" cy="70" r="2.5" fill="#56b7e6" />
      </g>
    ),
  },
  {
    match: /power supply/i,
    tint: "#e4eaf1",
    art: (
      <>
        <path d="M24 74v5M96 74v5" stroke={K} strokeWidth="7" {...line} />
        <rect x="12" y="13" width="96" height="63" rx="6" fill={D} />
        <rect x="20" y="21" width="36" height="17" rx="2" fill={K} />
        <rect x="64" y="21" width="36" height="17" rx="2" fill={K} />
        <path d="M27 26v7M33 26h5v3.5h-5V33h5M46 26h-4v3.5h4V33h-4" stroke={T} strokeWidth="1.8" {...line} />
        <path d="M71 26h4v7h-4zM82 26v3.5h4M86 26v7" stroke={R} strokeWidth="1.8" {...line} />
        <circle cx="31" cy="49" r="6" fill={Y} />
        <circle cx="89" cy="49" r="6" fill={Y} />
        {dots([48, 72], [64], 4, R)}
        {dots([36, 84], [64], 4, K)}
        <circle cx="60" cy="50" r="3" fill={T} />
      </>
    ),
  },
  {
    match: /function generator/i,
    tint: "#e4eaf1",
    art: (
      <>
        <rect x="10" y="20" width="100" height="50" rx="6" fill={W} />
        <rect x="16" y="26" width="46" height="32" rx="3" fill={K} />
        <path d="M20 37h6v-7h7v7h7v-7h7v7h7v-7h4" stroke={Y} strokeWidth="1.8" {...line} />
        <path d="M20 50c4-9 7-9 10 0s7 9 10 0 7-9 10 0 5 5 8 2" stroke={T} strokeWidth="1.8" {...line} />
        <circle cx="90" cy="38" r="11" fill={D} />
        <path d="M90 38l6-6" stroke={Y} strokeWidth="2.5" {...line} />
        {dots([70], [30, 38, 46], 2.5, G)}
        <circle cx="82" cy="60" r="4" fill="none" stroke={Y} strokeWidth="2.5" />
        <circle cx="98" cy="60" r="4" fill="none" stroke="#56b7e6" strokeWidth="2.5" />
        <path d="M24 70v6M96 70v6" stroke={K} strokeWidth="6" {...line} />
      </>
    ),
  },
  {
    match: /logic analy/i,
    tint: "#e4eaf1",
    art: (
      <>
        {[R, "#f08a24", Y, "#38b26d", "#56b7e6", B, "#8a5cc2", G].map((colour, i) => (
          <path
            key={colour}
            d={`M54 ${31 + i * 4}C38 ${31 + i * 4} 34 ${12 + i * 9.5} 14 ${12 + i * 9.5}`}
            stroke={colour}
            strokeWidth="2.2"
            {...line}
          />
        ))}
        <path d="M94 45h16" stroke={K} strokeWidth="4" {...line} />
        <rect x="52" y="24" width="44" height="42" rx="6" fill={K} />
        <path d="M61 50h5v-9h6v9h6v-9h6v9h4" stroke={T} strokeWidth="2" {...line} />
        <circle cx="88" cy="32" r="2" fill={T} />
      </>
    ),
  },
  {
    match: /lcr/i,
    tint: "#e4eaf1",
    art: (
      <>
        <rect x="37" y="5" width="46" height="80" rx="7" fill={B} />
        <rect x="42" y="10" width="36" height="22" rx="3" fill="#cfe6d8" />
        <path d="M46 21h4c0-5 4-5 4 0 0-5 4-5 4 0 0-5 4-5 4 0h3M68 16v10M72 16v10M72 21h3" stroke={K} strokeWidth="1.6" {...line} />
        {dots([48, 60, 72], [42, 52, 62], 3.6, W)}
        <circle cx="48" cy="42" r="3.6" fill={Y} />
        <rect x="48" y="72" width="8" height="6" rx="1" fill={K} />
        <rect x="64" y="72" width="8" height="6" rx="1" fill={K} />
      </>
    ),
  },
  {
    match: /breadboard/i,
    tint: "#dcefec",
    art: (
      <>
        <rect x="10" y="20" width="100" height="54" rx="4" fill={W} />
        <path d="M16 26h88" stroke={R} strokeWidth="1.2" />
        <path d="M16 68h88" stroke={B} strokeWidth="1.2" />
        <rect x="10" y="45" width="100" height="4" fill="#dfe5eb" />
        {dots(range(18, 15, 6), [31, 36, 41, 53, 58, 63], 1.2, "#8b96a3")}
        <path d="M30 36C30 8 60 8 60 36" stroke={R} strokeWidth="2.8" {...line} />
        <path d="M48 41C48 16 90 14 90 36" stroke="#e0a800" strokeWidth="2.8" {...line} />
        <path d="M36 58c0-20 30-20 30-5" stroke={B} strokeWidth="2.8" {...line} />
        <rect x="76" y="41" width="20" height="13" rx="1.5" fill={K} />
      </>
    ),
  },
  {
    match: /fpga/i,
    tint: "#dcefec",
    art: (
      <>
        <rect x="14" y="14" width="92" height="64" rx="5" fill="#274f9b" />
        <rect x="22" y="9" width="24" height="12" rx="2" fill={G} />
        <rect x="80" y="9" width="16" height="12" rx="2" fill={G} />
        <rect x="46" y="28" width="26" height="26" rx="2" fill={K} />
        <rect x="52" y="34" width="14" height="14" rx="1" fill={D} />
        {dots(range(24, 11, 7.2), [61], 1.8, Y)}
        {range(21.5, 11, 7.2).map((x) => (
          <rect key={x} x={x} y="66" width="5" height="8" rx="1" fill={W} />
        ))}
        <rect x="22" y="32" width="16" height="16" rx="1.5" fill={K} />
        <path d="M27 36h6v4h-6v4h6" stroke={R} strokeWidth="1.6" {...line} />
        {dots([83, 97], [40], 3, G)}
        {dots([90], [33, 47], 3, G)}
      </>
    ),
  },
  {
    match: /cable tester/i,
    tint: "#eee9e4",
    art: (
      <>
        <path d="M42 24C42 4 90 2 90 32" stroke={B} strokeWidth="4" {...line} />
        <rect x="22" y="22" width="40" height="60" rx="6" fill={Y} />
        <rect x="35" y="18" width="14" height="10" rx="1.5" fill={K} />
        <rect x="28" y="34" width="28" height="30" rx="3" fill={K} />
        {dots([35], [39, 45, 51, 57], 2, T)}
        <path d="M41 39h9M41 45h9M41 51h9M41 57h9" stroke={G} strokeWidth="1.8" {...line} />
        <circle cx="42" cy="73" r="4" fill={R} />
        <rect x="76" y="36" width="28" height="42" rx="5" fill={D} />
        <rect x="83" y="31" width="14" height="10" rx="1.5" fill={K} />
        {dots([90], [48, 55, 62, 69], 2, T)}
      </>
    ),
  },
  {
    match: /crimp/i,
    tint: "#eee9e4",
    art: (
      <g transform="rotate(28 60 45)">
        <path d="M54 40C44 54 44 70 48 88" stroke={R} strokeWidth="9" {...line} />
        <path d="M66 40c10 14 10 30 6 48" stroke={R} strokeWidth="9" {...line} />
        <path d="M44 4h13v18h6V4h13l3 22-11 18H52L41 26z" fill={K} />
        <rect x="56" y="24" width="8" height="8" rx="1" fill={G} />
        <circle cx="60" cy="38" r="3.5" fill={Y} />
      </g>
    ),
  },
  {
    match: /thermal/i,
    tint: "#e4eaf1",
    art: (
      <>
        <path d="M50 52h20l5 32a4 4 0 0 1-4 4H49a4 4 0 0 1-4-4z" fill={K} />
        <rect x="24" y="4" width="72" height="54" rx="8" fill={D} />
        <rect x="31" y="11" width="58" height="40" rx="3" fill="#2a1a6e" />
        <path d="M31 51V38c14-10 20-24 32-22s14 18 26 20v15z" fill="#b1306f" />
        <path d="M42 51c4-14 10-26 20-26s12 16 18 26z" fill="#f0712c" />
        <path d="M52 51c2-9 5-16 10-16s7 9 9 16z" fill={Y} />
        <path d="M60 25v12M54 31h12" stroke={W} strokeWidth="1.4" {...line} />
        <rect x="56" y="64" width="8" height="10" rx="2" fill={Y} />
      </>
    ),
  },
  {
    match: /wrist|esd/i,
    tint: "#fff0c2",
    art: (
      <>
        <path d="M56 50c8 0 4 12 10 12s2-12 8-12 2 12 8 12 2-12 8-12 3 10 10 12" stroke={K} strokeWidth="2.6" {...line} />
        <ellipse cx="38" cy="42" rx="24" ry="28" fill="none" stroke={B} strokeWidth="11" />
        <rect x="52" y="40" width="14" height="18" rx="3" fill={K} />
        <circle cx="59" cy="49" r="3.5" fill={G} />
        <path d="M100 62l12-7M100 62l12 6" stroke={R} strokeWidth="5" {...line} />
      </>
    ),
  },
  {
    match: /caliper/i,
    tint: "#eee9e4",
    art: (
      <>
        <rect x="8" y="32" width="104" height="12" rx="1.5" fill={G} />
        <path d="M8 32V20l8 12zM8 44h12l-6 36c-4-6-6-20-6-36z" fill={G} />
        <path d="M34 32V20l8 12zM34 44h12l-6 36c-4-6-6-20-6-36z" fill={K} />
        {range(72, 13, 3).map((x, i) => (
          <path key={x} d={`M${x} 44v-${i % 4 === 0 ? 7 : 4}`} stroke={K} strokeWidth="1" />
        ))}
        <rect x="32" y="26" width="36" height="24" rx="4" fill={K} />
        <rect x="37" y="30" width="22" height="11" rx="1.5" fill="#cfe6d8" />
        <path d="M42 33v5M47 33h3.5v5H47zM55 33v5" stroke={K} strokeWidth="1.2" {...line} />
        {dots([41, 48, 55], [45.5], 1.8, Y)}
      </>
    ),
  },
  {
    match: /solder/i,
    tint: "#dcefec",
    art: (
      <>
        <path d="M52 66c16 14 26 6 30-6" stroke={K} strokeWidth="3" {...line} />
        <rect x="8" y="26" width="48" height="50" rx="6" fill={Y} />
        <rect x="14" y="32" width="36" height="18" rx="2.5" fill={K} />
        <path d="M20 37h4v4h-4v4h4M29 37h4v8h-4zM38 37h4v8h-4z" stroke={R} strokeWidth="1.7" {...line} />
        <circle cx="24" cy="63" r="6" fill={B} />
        <circle cx="42" cy="63" r="3" fill={K} />
        <path d="M66 78h44" stroke={K} strokeWidth="6" {...line} />
        <path d="M90 76l8-20" stroke={G} strokeWidth="3" {...line} />
        <path d="M78 58l-8 12" stroke={G} strokeWidth="3" {...line} />
        <path d="M94 34L79 57" stroke={D} strokeWidth="7" {...line} />
        <path d="M107 13L95 32" stroke={B} strokeWidth="9" {...line} />
      </>
    ),
  },
  {
    match: /goggle/i,
    tint: "#fff0c2",
    art: (
      <>
        <path d="M18 38C2 34 2 56 18 54M102 38c16-4 16 18 0 16" stroke={K} strokeWidth="7" {...line} />
        <path
          d="M28 24h64c8 0 13 6 13 14v10c0 12-7 20-18 20-13 0-17-12-27-12s-14 12-27 12c-11 0-18-8-18-20V38c0-8 5-14 13-14z"
          fill="#a9dcf0"
          stroke={K}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M30 50l14-17M40 54l17-21" stroke={W} strokeWidth="4" {...line} />
      </>
    ),
  },
];

const fallback = {
  tint: "#e4eaf1",
  art: (
    <>
      <path d="M44 28V18h32v10" stroke={K} strokeWidth="5" {...line} />
      <rect x="18" y="27" width="84" height="48" rx="6" fill={Y} />
      <path d="M18 48h84" stroke={K} strokeWidth="4" />
      <rect x="52" y="42" width="16" height="13" rx="2" fill={K} />
    </>
  ),
};

type Props = { name: string; className?: string; /** Leave out the tinted background. */ plain?: boolean };

export function EquipmentArt({ name, className = "", plain = false }: Props) {
  const { tint, art } = drawings.find((d) => d.match.test(name)) ?? fallback;
  return (
    <svg
      viewBox={plain ? "0 0 120 90" : "-20 -14 160 118"}
      aria-hidden="true"
      className={`h-auto ${plain ? "" : "rounded-xl"} ${className}`}
      style={plain ? undefined : { backgroundColor: tint }}
    >
      {art}
    </svg>
  );
}
