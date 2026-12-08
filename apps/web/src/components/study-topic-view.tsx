"use client";

import { useParams } from "next/navigation";
import { StudyPending, useStudyGate } from "@/components/study-gate";
import type { CurriculumModule } from "@/lib/curriculum";

/** A topic address has no page of its own. The gate opens its doing card. */
export function StudyTopicView({ modules }: { modules: CurriculumModule[] }) {
  const params = useParams<{ moduleId: string; topicId: string }>();
  useStudyGate(modules, {
    moduleId: params.moduleId,
    topicId: params.topicId,
  });

  return <StudyPending />;
}
