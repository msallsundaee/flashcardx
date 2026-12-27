import "./illustrations.css";
import "./scenes.css";
import type { CSSProperties, ReactNode } from "react";

// Small scenes for the quiet moments, made of study cards so they suit any subject. All share one hand: 5px outlines,
// white paper, a band on top. Blue, orange, green and red keep their meaning (new, learning, review, wrong) inside them.

function Scene({ name, children }: { name: string; children: ReactNode }) {
  return (
    <svg className={`art ${name}`} viewBox="0 0 200 150" aria-hidden="true">
      {children}
    </svg>
  );
}

const star = (x: number, y: number, size: number, i: number) => (
  <path key={i} className="art-star" transform={`translate(${x} ${y}) scale(${size})`} d="M0-10Q1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5 0-10z" style={{ "--i": i } as CSSProperties} />
);

const SHAPE = { x: -30, y: -41, width: 60, height: 82, rx: 10 };
/** A study card: paper, a band in one of the four colours, two written lines unless something else is on it, and the outline. */
const card = (x: number, y: number, r: number, tone: string, on: ReactNode = <path className="art-lines" d="M-17-3h34M-17 10h20" />) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect className="art-paper" {...SHAPE} />
    <path data-tone={tone} d="M-30-23v-8a10 10 0 0 1 10-10h40a10 10 0 0 1 10 10v8z" />
    {on}
    <rect className="art-edge" {...SHAPE} />
  </g>
);

/** Nothing here yet (no decks, an empty folder, a deck with no cards): two cards, and a place waiting for the next. */
export function Blank() {
  return (
    <Scene name="blank">
      <circle className="blank-glow" cx="100" cy="72" r="46" />
      {card(40, 80, -12, "review")}
      {card(160, 80, 12, "learning")}
      <rect className="blank-slot" {...SHAPE} transform="translate(100 71)" />
      <path className="blank-plus" d="M100 57v28M86 71h28" />
    </Scene>
  );
}

/** Nothing due: the deck sleeps under the moon. */
export function Resting() {
  return (
    <Scene name="resting">
      <path className="art-moon" d="M185 40a21 21 0 1 1-19-30 17 17 0 0 0 19 30z" />
      {star(40, 34, 0.7, 0)}
      {star(24, 70, 0.45, 1)}
      {star(176, 76, 0.5, 2)}
      {card(104, 82, 9, "review", null)}
      {card(98, 83, -4, "review", <path className="resting-eyes" d="M-15 4q6 6 12 0M3 4q6 6 12 0" />)}
      <path className="art-edge" d="M40 128h120" />
      <path className="resting-z" d="M108 30h8l-8 9h8" />
      <path className="resting-z" d="M119 10h10l-10 11h10" />
    </Scene>
  );
}

/** No misses: a card with a clean mark. */
export function Spotless() {
  return (
    <Scene name="spotless">
      {card(92, 72, -8, "review")}
      <g className="spotless-seal">
        <circle data-tone="review" cx="124" cy="106" r="21" />
        <path className="spotless-tick" d="M114 107l7 7 13-14" />
      </g>
      {star(38, 40, 1.1, 0)}
      {star(160, 44, 0.8, 1)}
      {star(40, 110, 0.6, 2)}
    </Scene>
  );
}

/** A deck being read: cards land on the pile, one after another, for as long as it takes. */
export function Dealing() {
  return (
    <Scene name="dealing">
      {card(104, 104, 9, "new", null)}
      {card(98, 104, -4, "new")}
      <g className="dealing-card">{card(100, 38, 5, "new")}</g>
    </Scene>
  );
}

/** A card small enough to sit in an envelope. */
const paper = (x: number, y: number, r: number, tone: string) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <g className="envelope-card">
      <rect className="art-paper" x="-24" y="-32" width="48" height="66" rx="8" />
      <path data-tone={tone} d="M-24-18v-6a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v6z" />
      <path className="art-lines" d="M-14-5h28M-14 5h18" />
    </g>
  </g>
);

/** A deck from someone else: a sample envelope in the deck's colour, opening. */
export function Envelope({ color }: { color: string }) {
  return (
    <Scene name="envelope">
      <g style={{ color }}>
        <path className="envelope-inside" d="M36 72h128v60a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z" />
        <path className="envelope-flap" d="M36 73L92 26q8-6 16 0l56 47z" />
        {paper(82, 58, -9, "review")}
        {paper(118, 58, 9, "new")}
        <path className="envelope-front" d="M36 72l56 36q8 5 16 0l56-36v60a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z" />
      </g>
    </Scene>
  );
}

/** A quiet moment on a label: the scene and its line of text. */
export function Quiet({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <div className="quiet">
      {art}
      <p className="deck-status">{children}</p>
    </div>
  );
}

type Parts = Record<"known" | "reviewing" | "learning" | "fresh", number>;

/** A deck's progress as a pile seen from the side: known well settles at the bottom, then reviewing, then learning; the rest is still empty. */
export function Meter({ parts }: { parts: Parts }) {
  return (
    <div className="meter" aria-hidden="true">
      {(["known", "reviewing", "learning", "fresh"] as const).map((part) => parts[part] > 0 && <i key={part} data-part={part} style={{ flexGrow: parts[part] }} />)}
    </div>
  );
}
