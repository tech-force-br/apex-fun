import { StudyDrillTransition } from "@/components/study-drill-transition";
import { StudyLoaded } from "@/components/study-loaded";
import { StudyCurriculumError } from "@/components/study-gate";
import { loadTopicBodies } from "@/lib/curriculum-db";
import { StudyTopicBodiesProvider } from "@/lib/study-curriculum";

export const metadata = {
  title: "Study · ApexFun",
};

/**
 * The card page loads its topic's card bodies (they are not in the layout
 * catalog) so the lesson and the left pane can render. The read checks the
 * opened card is in the topic, so a crossed address ships no bodies; a failed
 * read shows the same error as a failed catalog load. See specs/12-data-model.md.
 */
export default async function StudyCardPage({
  params,
}: {
  params: Promise<{ moduleId: string; topicId: string; cardId: string }>;
}) {
  const { topicId, cardId } = await params;
  const bodies = await loadTopicBodies(topicId, cardId);

  if (!bodies.ok) {
    return (
      <StudyDrillTransition>
        <StudyCurriculumError />
      </StudyDrillTransition>
    );
  }

  return (
    <StudyDrillTransition>
      <StudyTopicBodiesProvider bodies={bodies.bodies}>
        <StudyLoaded view="card" />
      </StudyTopicBodiesProvider>
    </StudyDrillTransition>
  );
}
