import { StudyCardView } from "@/components/study-card-view";
import { StudyCurriculumError } from "@/components/study-gate";
import { StudyModuleView } from "@/components/study-module-view";
import { StudyTopicView } from "@/components/study-topic-view";
import { StudyView } from "@/components/study-view";
import { loadStudyCurriculum } from "@/lib/curriculum-db";

export async function StudyLoaded({
  view,
}: {
  view: "map" | "module" | "topic" | "card";
}) {
  const loaded = await loadStudyCurriculum();
  if (!loaded.ok) return <StudyCurriculumError />;
  const { modules } = loaded;
  if (view === "map") return <StudyView modules={modules} />;
  if (view === "module") return <StudyModuleView modules={modules} />;
  if (view === "topic") return <StudyTopicView modules={modules} />;
  return <StudyCardView modules={modules} />;
}
