"use client";

import { StudyCardView } from "@/components/study-card-view";
import { StudyModuleView } from "@/components/study-module-view";
import { StudyTopicView } from "@/components/study-topic-view";
import { StudyView } from "@/components/study-view";
import { useStudyCurriculum } from "@/lib/study-curriculum";

export function StudyLoaded({
  view,
}: {
  view: "map" | "module" | "topic" | "card";
}) {
  const modules = useStudyCurriculum();
  if (view === "map") return <StudyView modules={modules} />;
  if (view === "module") return <StudyModuleView modules={modules} />;
  if (view === "topic") return <StudyTopicView modules={modules} />;
  return <StudyCardView modules={modules} />;
}
