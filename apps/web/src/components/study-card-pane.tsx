"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { DoneCheck, LockSvg } from "@/components/study-status-mark";
import { useLocale } from "@/components/locale-provider";
import {
  cardAvailability,
  cardLabel,
  cardMark,
  type CardMark,
  type Topic,
} from "@/lib/curriculum";
import { paneScrollOffset, rememberPaneScrollOffset } from "@/lib/study-pane-memory";
import { studyCopy } from "@/lib/study-copy";

export function TopicCardPane({
  moduleId,
  topic,
  finished,
  unlockAll,
  activeCardId,
}: {
  moduleId: string;
  topic: Topic;
  finished: ReadonlySet<string>;
  unlockAll: boolean;
  activeCardId: string;
}) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const paneRef = useRef<HTMLElement>(null);

  // A card click swaps the card route, which remounts this list. Put the list
  // back where the learner left it so the pane's scrollbar does not move.
  useLayoutEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    pane.scrollTop = paneScrollOffset(topic.id);
    const remember = () => rememberPaneScrollOffset(topic.id, pane.scrollTop);
    pane.addEventListener("scroll", remember, { passive: true });
    return () => {
      remember();
      pane.removeEventListener("scroll", remember);
    };
  }, [topic.id]);

  return (
    <nav
      ref={paneRef}
      aria-label={copy.topicCards}
      className="study-card-pane max-h-64 min-h-0 w-full shrink-0 overflow-y-auto rounded-lg border border-line bg-white p-3 md:max-h-none md:w-72"
    >
      <h2 className="truncate text-sm font-bold text-ink">
        {topic.names[locale]}
      </h2>
      <ol className="mt-3 space-y-1.5">
        {topic.cards.map((card, cardIndex) => {
          const locked =
            cardAvailability(topic, cardIndex, finished, unlockAll) === "locked";
          const current = card.id === activeCardId;
          const typeLabel = card.type === "theory" ? copy.theory : copy.exercise;
          const name = cardLabel(card, locale);
          const className = `flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left ${
            current
              ? "border-accent bg-highlight"
              : locked
                ? "border-transparent"
                : "border-transparent hover:bg-space active:border-accent active:bg-highlight"
          }`;
          const inner = (
            <>
              <CardStatusMark mark={cardMark(topic, cardIndex, finished)} />
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-medium break-words ${
                    locked ? "text-muted" : "text-ink"
                  }`}
                >
                  {name}
                </span>
                <span className="mt-0.5 block text-xs text-muted">{typeLabel}</span>
              </span>
            </>
          );
          const label = `${name}, ${typeLabel}`;

          return (
            <li key={card.id}>
              {locked ? (
                <button
                  type="button"
                  disabled
                  className={`${className} study-lock-cursor`}
                  aria-label={label}
                >
                  {inner}
                </button>
              ) : (
                <Link
                  href={`/study/${moduleId}/${topic.id}/${card.id}`}
                  scroll={false}
                  prefetch
                  className={`${className} cursor-pointer`}
                  aria-current={current ? "page" : undefined}
                  aria-label={label}
                >
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CardStatusMark({ mark }: { mark: CardMark }) {
  if (mark === "later") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-muted">
        <LockSvg className="h-3.5 w-3.5" />
      </span>
    );
  }

  if (mark === "done") return <DoneCheck />;

  return (
    <span className="h-6 w-6 shrink-0 rounded-full bg-accent" aria-hidden="true" />
  );
}
