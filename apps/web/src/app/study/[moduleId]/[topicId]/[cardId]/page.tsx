import { StudyDrillTransition } from "@/components/study-drill-transition";
import { StudyLoaded } from "@/components/study-loaded";

export const metadata = {
  title: "Study · ApexFun",
};

/**
 * The card page renders the shell. The topic's card bodies load on the client,
 * once when the topic is opened, and are held while the student stays in the
 * topic. See specs/12-data-model.md.
 */
export default function StudyCardPage() {
  return (
    <StudyDrillTransition>
      <StudyLoaded view="card" />
    </StudyDrillTransition>
  );
}
