// Pure helpers over cards: the user's own corrections, option shuffling, misses, and progress breakdown.
import type { Card, Deck, Option } from "./apkg";
import { startOfDay, type Progress } from "./srs.ts";

export type Quiz = NonNullable<Card["quiz"]>;
/** What the user changed on a card: a flag, a note, or a corrected answer (original option letters). */
export type Edit = { flag?: boolean; note?: string; answers?: string[] };
export type Edits = Record<string, Edit>;
export type Misses = Record<string, { n: number; last: number }>;

/** True when every word of the query is somewhere in the (lowercase) text, in any order. An empty query matches all. */
export const matches = (text: string, query: string) => query.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));

export const plain = (html: string) =>
  html
    .replace(/<img[^>]*>/g, " [image] ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Options that point at other options by position ("1st & 3rd choices only", "All of the above", "C & D")
// stop making sense once the order changes.
const POSITIONAL =
  /\b(choices?|options?|above|below|all except|all of|none of|either|former|latter|\d(st|nd|rd|th))\b|^\s*(all|both|neither|none|any)\b|\b[a-j]\s*(&|and|or|nor|,|\/|\+|-|to)\s*[a-j]\b|^\s*(only\s+)?[a-j](\s+only)?\s*$/i;
export const isPositional = (options: Option[]) => options.some((o) => POSITIONAL.test(plain(o.html)));

/** The original option letters in the order they will be shown. */
export function optionOrder(quiz: Quiz, shuffle: boolean, rand: () => number = Math.random): string[] {
  const keys = quiz.options.map((o) => o.key);
  if (!shuffle || isPositional(quiz.options)) return keys;
  return keys
    .map((k) => ({ k, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.k);
}

/** The quiz as shown: the user's corrected answer applied, options in `order` and re-lettered a, b, c… */
export function present(quiz: Quiz, edit: Edit | undefined, order: string[]): Quiz {
  // A correction that no longer names any option (the deck changed) falls back to the deck's answer.
  const fixed = edit?.answers?.filter((a) => order.includes(a)) ?? [];
  const answers = fixed.length ? fixed : quiz.answers;
  // In the deck's own order the deck's own letters stay, so "Answer c" still matches the reviewer and its solutions.
  const shuffledOrder = order.some((k, i) => k !== quiz.options[i].key);
  const letter = (orig: string) => (shuffledOrder ? String.fromCharCode(97 + order.indexOf(orig)) : orig);
  return {
    ...quiz,
    options: order.map((orig) => ({ key: letter(orig), html: quiz.options.find((o) => o.key === orig)!.html })),
    answers: answers.filter((a) => order.includes(a)).map(letter).sort(),
  };
}

export const addMiss = (m: Misses, id: string, now: number): Misses => ({ ...m, [id]: { n: (m[id]?.n ?? 0) + 1, last: now } });
export const missedToday = (m: Misses, ids: string[], now: number) => ids.filter((id) => m[id] && m[id].last >= startOfDay(now));
export const mostMissed = (m: Misses, ids: string[], limit: number) =>
  ids
    .filter((id) => m[id])
    .sort((a, b) => m[b].n - m[a].n || m[b].last - m[a].last)
    .slice(0, limit);

/** A card counts as known well once its review interval reaches three weeks. */
export const KNOWN_DAYS = 21;
export function breakdown(ids: string[], progress: Progress) {
  const out = { fresh: 0, learning: 0, reviewing: 0, known: 0 };
  for (const id of ids) {
    const s = progress[id];
    if (!s) out.fresh++;
    else if (s.ivl === 0) out.learning++;
    else if (s.ivl < KNOWN_DAYS) out.reviewing++;
    else out.known++;
  }
  return out;
}

export function shuffled<T>(list: T[], rand: () => number = Math.random): T[] {
  return list
    .map((v) => ({ v, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.v);
}

const asHtml = (text: string) => text.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
const PICTURE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
/** A card from typed text. With wrong choices it is multiple choice, the answer landing at a random letter; without, a flip card. */
export function ownCard(typed: NonNullable<Card["own"]>, id = `own-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, random = Math.random): Card {
  const [q, a] = [typed.q.trim(), typed.a.trim()];
  const others = [...new Set(typed.others.map((o) => o.trim()))].filter((o) => o && o !== a).slice(0, 7);
  // Tested because it lands inside an HTML attribute, and a card from a shared deck can carry anything here.
  const image = typed.image && PICTURE.test(typed.image) ? typed.image : undefined;
  const front = asHtml(q) + (image ? `<img src="${image}" alt="Picture for this question">` : "");
  const card: Card = { id, front, back: asHtml(a), own: { q, a, others, image } };
  if (!others.length) return card;
  const at = Math.floor(random() * (others.length + 1));
  const options = [...others.slice(0, at), a, ...others.slice(at)].map((text, i) => ({ key: String.fromCharCode(97 + i), html: asHtml(text) }));
  return { ...card, quiz: { prompt: card.front, options, answers: [options[at].key], extra: "", source: "Your card" } };
}

// What a first visit finds, so the app shows how it works: a few short decks on different subjects.
// Typed like the user's own cards: question, answer, then any wrong choices.
const SAMPLES: Record<string, { color: string; cards: string[][] }> = {
  Biology: {
    color: "Forest",
    cards: [
      ["What is the powerhouse of the cell?", "Mitochondria", "Nucleus", "Ribosome", "Golgi apparatus"],
      ["How many bones are in the adult human body?", "206", "186", "212", "300"],
      ["What is the largest organ of the human body?", "Skin", "Liver", "Lungs", "Brain"],
      ["Which molecule carries genetic information in cells?", "DNA", "ATP", "Glucose", "Haemoglobin"],
      ["What is photosynthesis?", "The process plants use to turn light, water and carbon dioxide into sugar and oxygen."],
    ],
  },
  Chemistry: {
    color: "Purple",
    cards: [
      ["What is the chemical symbol for sodium?", "Na", "S", "So", "N"],
      ["What is the chemical formula of water?", "H₂O", "CO₂", "O₂", "H₂O₂"],
      ["Which is the lightest element?", "Hydrogen", "Helium", "Lithium", "Oxygen"],
      ["What is the pH of pure water at 25 °C?", "7", "0", "1", "14"],
      ["What does an element's atomic number tell you?", "The number of protons in each of its atoms."],
    ],
  },
  Geography: {
    color: "Teal",
    cards: [
      ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
      ["Which is the largest ocean?", "Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean"],
      ["Which is the largest continent by area?", "Asia", "Africa", "North America", "Europe"],
      ["What is the capital of Japan?", "Tokyo", "Kyoto", "Osaka", "Seoul"],
      ["What is the highest mountain above sea level?", "Mount Everest, at about 8,849 metres."],
    ],
  },
  Math: {
    color: "Navy",
    cards: [
      ["What is 7 × 8?", "56", "54", "48", "64"],
      ["What is the square root of 144?", "12", "14", "11", "24"],
      ["What do the angles of a triangle add up to?", "180°", "90°", "270°", "360°"],
      ["What is 15% of 200?", "30", "15", "20", "35"],
      ["What is a prime number?", "A whole number greater than 1 that can only be divided evenly by 1 and itself."],
    ],
  },
};
export const SAMPLE_SUBJECTS = Object.entries(SAMPLES).map(([name, s]) => ({ name, color: s.color, cards: s.cards.length }));
export const sampleDecks = (): Deck[] =>
  Object.entries(SAMPLES).map(([subject, { color, cards }]) => ({
    id: `sample-${subject.toLowerCase()}`,
    name: `${subject} (sample)`,
    color,
    builtIn: false,
    cards: cards.map(([q, a, ...others], i) => ownCard({ q, a, others }, `s${i}`)),
  }));
export const isSample = (deck: Deck) => deck.id.startsWith("sample-");

/** Band colours for a deck. Dark enough for white text, and none of the four that mean new, learning, review or wrong. */
export const DECK_COLORS: Record<string, string> = {
  Black: "#1d1d1f",
  Slate: "#475569",
  Navy: "#1e2f5c",
  Purple: "#6d28d9",
  Pink: "#a21caf",
  Rose: "#be185d",
  Maroon: "#7a1230",
  Brown: "#78471f",
  Gold: "#8f6200",
  Olive: "#56611a",
  Forest: "#14492f",
  Teal: "#0e7490",
};
