"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { Card, CurriculumModule } from "@/lib/curriculum";
import type { CardBody } from "@/lib/curriculum-db";
import { loadTopicBodiesAction } from "@/lib/study-curriculum-actions";

const CurriculumContext = createContext<CurriculumModule[] | null>(null);

/** The bodies of the one topic the student is in, keyed by card id. */
type TopicBodies = {
  topicId: string;
  bodies: Map<string, CardBody>;
};

/**
 * What the current topic's bodies are doing. `error` means the read failed, so
 * the card shows the same error as a failed catalog load. See specs/12-data-model.md.
 */
type TopicBodiesState = {
  held: TopicBodies | null;
  errorTopicId: string | null;
};

const TopicBodiesContext = createContext<TopicBodiesState>({
  held: null,
  errorTopicId: null,
});

type TopicBodiesStatus = "loading" | "ready" | "error";

/** What a load settles to, so the caller can retry after a failure. */
type LoadOutcome = "ready" | "error" | "dropped";

const TopicBodiesLoaderContext = createContext<
  ((topicId: string, cardId: string) => void) | null
>(null);

/** A card route is `/study/<module>/<topic>/<card>`. */
function isCardPath(pathname: string) {
  return pathname.split("/").filter(Boolean).length === 4;
}

/**
 * The catalog loaded with the study layout.
 * Its cards carry structure only; bodies load per topic while the student is in it.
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
 * Holds one topic's card bodies while the student is in that topic.
 * The first card of a topic reads them through the server action. The next card
 * in the same topic reuses them. Opening another topic drops the old topic's
 * bodies, so only one topic is held at a time. See specs/12-data-model.md.
 */
export function StudyTopicBodiesProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [held, setHeld] = useState<TopicBodies | null>(null);
  const [errorTopicId, setErrorTopicId] = useState<string | null>(null);
  const [prevPath, setPrevPath] = useState(pathname);
  // Mirrors `held` for callbacks and async work, never read during render.
  const heldMirror = useRef<TopicBodies | null>(null);
  const inFlight = useRef<Map<string, Promise<void>>>(new Map());
  const live = useRef(true);
  // Bumped on every drop (route leaves a card route, or another topic opens).
  // A read that started before the bump must not re-add its topic. Read at
  // resolve time, never during render.
  const dropGeneration = useRef(0);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  useEffect(() => {
    heldMirror.current = held;
  }, [held]);

  // Drop the held topic once the route is no longer a card route (the module
  // topic list or the map). Adjusting during render from state keeps this out of
  // an effect. On a card route the topic stays, so a same-topic card click
  // reuses it. The mirror is cleared and the generation bumped here too, so an
  // in-flight read that lands after the drop does not re-add the topic it was
  // leaving. See specs/12-data-model.md.
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (!isCardPath(pathname)) {
      if (held !== null) setHeld(null);
      if (errorTopicId !== null) setErrorTopicId(null);
      heldMirror.current = null;
      dropGeneration.current += 1;
    }
  }

  const load = useCallback((topicId: string, cardId: string) => {
    // A new topic is opened: drop the previous topic's bodies, so only one is
    // kept at a time. The same topic short-circuits and reads nothing.
    const current = heldMirror.current;
    if (current && current.topicId !== topicId) {
      heldMirror.current = null;
      setHeld(null);
      dropGeneration.current += 1;
    }
    if (current?.topicId === topicId) return;
    if (inFlight.current.has(topicId)) return;

    // A fresh read clears any error shown for this topic.
    setErrorTopicId((shown) => (shown === topicId ? null : shown));

    const startedAt = dropGeneration.current;

    const request = (async () => {
      try {
        const result = await loadTopicBodiesAction(topicId, cardId);
        if (!live.current) return "dropped";
        if (!result.ok) return "error";
        // A drop (this topic left, or another topic opened) happened while the
        // read was in flight, so this answer is stale and must not be held.
        if (dropGeneration.current !== startedAt) return "dropped";
        const next: TopicBodies = {
          topicId,
          bodies: new Map(result.bodies.map((body) => [body.id, body])),
        };
        heldMirror.current = next;
        setHeld(next);
        return "ready";
      } catch {
        return "error";
      }
    })()
      .then((settled: LoadOutcome) => {
        if (settled === "error") setErrorTopicId(topicId);
      })
      .finally(() => {
        inFlight.current.delete(topicId);
      });

    inFlight.current.set(topicId, request);
  }, []);

  const value = useMemo<TopicBodiesState>(
    () => ({ held, errorTopicId }),
    [held, errorTopicId],
  );

  return (
    <TopicBodiesLoaderContext.Provider value={load}>
      <TopicBodiesContext.Provider value={value}>
        {children}
      </TopicBodiesContext.Provider>
    </TopicBodiesLoaderContext.Provider>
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
 * Merge the held topic's bodies into the bodyless cards so the lesson and pane
 * can render. Cards in another topic stay bodyless until that topic is opened.
 */
function mergeBodies(
  modules: CurriculumModule[],
  held: TopicBodies | null,
): CurriculumModule[] {
  if (!held || held.bodies.size === 0) return modules;
  const bodies = held.bodies;
  return modules.map((module) => ({
    ...module,
    topics: module.topics.map((topic) => {
      if (topic.id !== held.topicId) return topic;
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
  const { held } = useContext(TopicBodiesContext);
  if (!modules) throw new Error("Study curriculum is unavailable.");
  return useMemo(() => mergeBodies(modules, held), [modules, held]);
}

/**
 * Declares the topic the student is in and loads its bodies when they are not
 * held yet. Returns the topic's read status: `loading` while the first read
 * runs, `ready` once held, and `error` when the read failed. The provider drops
 * the topic when the route stops being a card route. See specs/12-data-model.md.
 */
export function useTopicBodies(
  topicId: string,
  cardId: string,
): TopicBodiesStatus {
  const { held, errorTopicId } = useContext(TopicBodiesContext);
  const load = useContext(TopicBodiesLoaderContext);
  if (!load) throw new Error("Study curriculum is unavailable.");

  useEffect(() => {
    load(topicId, cardId);
  }, [load, topicId, cardId]);

  if (held?.topicId === topicId) return "ready";
  if (errorTopicId === topicId) return "error";
  return "loading";
}
