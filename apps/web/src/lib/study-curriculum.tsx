"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Card, CurriculumModule } from "@/lib/curriculum";
import type { CardBody } from "@/lib/curriculum-db";

const CurriculumContext = createContext<CurriculumModule[] | null>(null);
const TopicBodiesContext = createContext<Map<string, CardBody> | null>(null);

/**
 * The catalog loaded with the study layout.
 * Its cards carry structure only; bodies load per topic on the card page.
 * Card, topic, and module changes keep this copy. A reload reads it again.
 */
export function StudyCurriculumProvider({
  modules,
  children,
}: {
  modules: CurriculumModule[];
  children: ReactNode;
}) {
  return (
    <CurriculumContext.Provider value={modules}>{children}</CurriculumContext.Provider>
  );
}

/**
 * The open topic's card bodies, loaded on the card page.
 * While this is absent the module tree keeps its bodyless cards.
 */
export function StudyTopicBodiesProvider({
  bodies,
  children,
}: {
  bodies: CardBody[];
  children: ReactNode;
}) {
  const value = useMemo(
    () => new Map(bodies.map((body) => [body.id, body])),
    [bodies],
  );
  return (
    <TopicBodiesContext.Provider value={value}>{children}</TopicBodiesContext.Provider>
  );
}

function withBody(card: Card, body: CardBody): Card {
  if (card.type === "theory" && body.type === "theory") {
    return { ...card, bodies: body.bodies, sampleApex: body.sampleApex, bodiesLoaded: true };
  }
  if (card.type === "exercise" && body.type === "exercise") {
    return { ...card, prompts: body.prompts, bodiesLoaded: true };
  }
  return card;
}

/**
 * Merge loaded bodies into the bodyless cards so the lesson and pane can render.
 * Empty bodies can only mean an empty topic: the card page fails the read on a
 * load error, so a topic that has cards always arrives with its bodies.
 */
function mergeBodies(
  modules: CurriculumModule[],
  bodies: Map<string, CardBody> | null,
): CurriculumModule[] {
  if (!bodies || bodies.size === 0) return modules;
  return modules.map((module) => ({
    ...module,
    topics: module.topics.map((topic) => {
      if (!topic.cards.some((card) => bodies.has(card.id))) return topic;
      return {
        ...topic,
        cards: topic.cards.map((card) => {
          const body = bodies.get(card.id);
          return body && card.bodiesLoaded === false ? withBody(card, body) : card;
        }),
      };
    }),
  }));
}

export function useStudyCurriculum() {
  const modules = useContext(CurriculumContext);
  const bodies = useContext(TopicBodiesContext);
  if (!modules) throw new Error("Study curriculum is unavailable.");
  return useMemo(() => mergeBodies(modules, bodies), [modules, bodies]);
}
