import "./illustrations.css";
import "./pile.css";
import type { CSSProperties } from "react";

export type Layer = { name: string; tone: "new" | "review" | "learning" | "wrong"; n: number };

const FLOOR = 332;
const DEPTH = 142;
const BOX = "M111 178h98a16 16 0 0 1 16 16v122a16 16 0 0 1-16 16h-98a16 16 0 0 1-16-16V194a16 16 0 0 1 16-16z";
// Dots thrown out with the cards: x, y, radius, colour.
const DOTS = [
  [36, 122, 5, "new"],
  [18, 58, 4, "review"],
  [104, 20, 5, "learning"],
  [214, 14, 4, "new"],
  [302, 66, 5, "wrong"],
  [284, 128, 4, "review"],
  [122, 134, 3.5, "wrong"],
  [200, 130, 4, "learning"],
] as const;

/** A pile of cards holding the session: one layer per answer given, as thick as its share, and the count on its label. */
export function Pile({ layers, total }: { layers: Layer[]; total: number }) {
  const card = (tone: string, x: number, y: number, r: number, front?: boolean) => (
    <g className="pile-card" style={{ "--x": `${160 - x}px`, "--y": `${168 - y}px`, "--r": `${r}deg` } as CSSProperties}>
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect className="pile-paper" x="-30" y="-41" width="60" height="82" rx="10" />
        <path data-tone={tone} d="M-30-23v-8a10 10 0 0 1 10-10h40a10 10 0 0 1 10 10v8z" />
        {front ? (
          <path className="pile-tick" d="M-12 9l8 8L13-1" />
        ) : (
          <path className="pile-lines" d="M-18-6h36M-18 6h36M-18 18h20" />
        )}
      </g>
    </g>
  );
  // From the bottom up; each layer is drawn down to the floor, so the ones below cover its foot.
  const tops = layers.map((_, i) => FLOOR - (DEPTH * layers.slice(0, i + 1).reduce((sum, l) => sum + l.n, 0)) / Math.max(1, total));
  return (
    <svg className="pile" viewBox={total > 0 ? "0 0 320 350" : "0 140 320 210"} aria-hidden="true">
      <defs>
        <clipPath id="pile-inside">
          <path d={BOX} />
        </clipPath>
      </defs>
      {total > 0 && (
        <>
          {card("learning", 78, 86, -20)}
          {card("review", 242, 86, 20)}
          {card("new", 160, 62, 0, true)}
          {DOTS.map(([x, y, r, tone], i) => (
            <circle key={i} className="pile-dot" data-tone={tone} cx={x} cy={y} r={r} style={{ "--x": `${160 - x}px`, "--y": `${168 - y}px`, animationDelay: `${900 + i * 35}ms` } as CSSProperties} />
          ))}
        </>
      )}
      <path className="pile-box" d={BOX} />
      <g clipPath="url(#pile-inside)">
        <g className="pile-layers">
          {layers.map((l, i) => l.n > 0 && <rect key={l.name} data-tone={l.tone} x="95" y={tops[i]} width="130" height={FLOOR - tops[i]} />).reverse()}
          {/* The cards' edges, seen from the side. */}
          {total > 0 && <path className="pile-edges" d={Array.from({ length: 12 }, (_, i) => `M95 ${FLOOR - (i + 1) * 11}h130`).join("")} />}
        </g>
      </g>
      <path className="pile-edge" d={BOX} />
      <g className="pile-label">
        <rect className="pile-paper" x="117" y="258" width="86" height="58" rx="9" />
        <path className="pile-band" d="M117 270v-3a9 9 0 0 1 9-9h68a9 9 0 0 1 9 9v3z" />
        {total > 0 ? (
          <text x="160" y="304" fontSize={total > 999 ? 24 : 32}>
            {total}
          </text>
        ) : (
          <path className="pile-tick" d="M148 293l8 8 15-15" />
        )}
      </g>
    </svg>
  );
}
