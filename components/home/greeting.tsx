"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Deck } from "@/lib/apkg";
import { QUOTES } from "@/lib/quotes";
import { today, type Settings } from "@/lib/store";
import { Fan } from "../illustrations/fan";

/** The top of the shelf: a greeting, how much is waiting, and a line to study by. */
export function Greeting({ decks, settings }: { decks: Deck[] | null; settings: Settings }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const hour = new Date().getHours();
    return {
      greeting: hour < 12 ? "Good morning!" : hour < 18 ? "Good afternoon!" : "Good evening!",
      total: (decks ?? []).reduce((n, deck) => n + today(deck, settings).total, 0),
    };
  });
  const { total } = now;
  // The quote keeps to two lines. Beside the fan on a phone the column is narrow, so one that needs a third
  // gives way to the next, measured before anything is painted. If none fits, the last one tried stays.
  const [at, setAt] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const quote = useRef<HTMLParagraphElement>(null);
  const tried = useRef(0);
  useLayoutEffect(() => {
    const el = quote.current!;
    const style = getComputedStyle(el);
    const lines = (el.clientHeight - parseFloat(style.paddingTop)) / parseFloat(style.lineHeight);
    if (lines > 2.5 && ++tried.current < QUOTES.length) setAt((i) => (i + 1) % QUOTES.length);
  }, [at]);

  return (
    <section className="hello" aria-label="Today">
        <p className="hello-title">{now.greeting}</p>
        <p className="hello-line">
          {total > 0 ? (
            <>
              <b>{total}</b> {total === 1 ? "card" : "cards"}
              {decks && decks.length > 1 ? ` in ${decks.length} decks` : ""}. Study well.
            </>
          ) : !decks ? (
            "Just a moment."
          ) : decks.length === 0 ? (
            "Add a deck to start."
          ) : (
            "All done for today."
          )}
        </p>
        <p className="hello-quote" ref={quote}>
          &ldquo;{QUOTES[at][0]}&rdquo; <span>{QUOTES[at][1]}</span>
        </p>
        {/* Clips the hand at the panel's foot but lets it rise past the top edge. */}
        <div className="fan-wrap">
          <Fan />
        </div>
    </section>
  );
}
