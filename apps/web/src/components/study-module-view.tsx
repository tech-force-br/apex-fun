"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { drillBack } from "@/components/study-drill-transition";
import { StudyPending, useStudyGate } from "@/components/study-gate";
import { StudyResetProgress } from "@/components/study-reset-progress";
import { StudyTestSettle } from "@/components/study-test-settle";
import { TopicPathRow } from "@/components/study-row";
import { useLocale } from "@/components/locale-provider";
import {
  topicAvailability,
  topicListMeta,
  topicRowState,
  type CurriculumModule,
} from "@/lib/curriculum";
import { studyCopy, topicListLine } from "@/lib/study-copy";
import { topicLandingHref } from "@/lib/study-route";

export function StudyModuleView({ modules }: { modules: CurriculumModule[] }) {
  const params = useParams<{ moduleId: string }>();
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const gate = useStudyGate(modules, {
    moduleId: params.moduleId,
  });

  if (gate.status !== "ready" || gate.depth !== "module") return <StudyPending />;

  const { selected, finished, unlockAll } = gate;

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-6 py-10">
      <Link
        href="/study"
        transitionTypes={drillBack}
        className="cursor-pointer text-sm text-muted hover:text-accent"
      >
        ← {copy.backToMap}
      </Link>
      <p
        id="topic-list-label"
        className="mt-6 text-xs font-bold tracking-[0.14em] text-accent uppercase"
      >
        {copy.topicsTitle}
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          {selected.names[locale]}
        </h1>
        {unlockAll ? (
          <div className="flex flex-wrap items-center gap-2">
            <StudyTestSettle module={selected} />
            <StudyResetProgress moduleId={selected.id} />
          </div>
        ) : null}
      </div>

      <ol className="mt-8" aria-labelledby="topic-list-label">
        {selected.topics.map((topic, topicIndex) => {
          const lock = topicAvailability(
            selected.status,
            selected.topics,
            topicIndex,
            finished,
            unlockAll,
          );
          const meta = topicListLine(topicListMeta(topic), copy);

          return (
            <li key={topic.id}>
              <TopicPathRow
                connectBelow={topicIndex < selected.topics.length - 1}
                markName={topic.names.en}
                name={topic.names[locale]}
                meta={meta}
                state={topicRowState(lock, topic, finished)}
                accessibleLabel={copy.folder}
                copy={copy}
                href={topicLandingHref(selected.id, topic, finished)}
              />
            </li>
          );
        })}
      </ol>
    </main>
  );
}
