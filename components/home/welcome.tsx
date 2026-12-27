import "./welcome.css";
import type { CSSProperties } from "react";
import { DECK_COLORS, SAMPLE_SUBJECTS } from "@/lib/cards";

const MIDDLE = (SAMPLE_SUBJECTS.length - 1) / 2;

/** The first visit: the sample decks themselves, held like a hand of cards, and the choice to keep them or start empty. */
export function Welcome({ onTry, onEmpty }: { onTry: () => void; onEmpty: () => void }) {
  return (
    <section className="label welcome">
      <ul className="welcome-hand" aria-label="Sample decks">
        {SAMPLE_SUBJECTS.map((deck, i) => (
          <li key={deck.name} style={{ "--i": i - MIDDLE, "--n": i } as CSSProperties}>
            <b style={{ background: DECK_COLORS[deck.color] }}>{deck.name}</b>
            <span>{deck.cards}</span>
            <small>cards</small>
          </li>
        ))}
      </ul>
      <div className="dialog-body">
        <h2>Welcome to flashcardx</h2>
        <p>A few sample decks are ready so you can see how it works. Remove them any time from the home page.</p>
        <p className="welcome-private">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M6 9V7a4 4 0 0 1 8 0v2M4.5 9h11v7.5h-11z" />
          </svg>
          Your decks stay on this device. No account.
        </p>
        <div className="dialog-actions">
          <button className="btn btn-ink" data-focus onClick={onTry}>
            Try the samples
          </button>
          <button className="btn btn-line" onClick={onEmpty}>
            Start empty
          </button>
        </div>
      </div>
    </section>
  );
}
