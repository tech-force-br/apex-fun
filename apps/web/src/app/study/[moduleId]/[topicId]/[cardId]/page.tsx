import { StudyDrillTransition } from "@/components/study-drill-transition";
import { StudyLoaded } from "@/components/study-loaded";

export const metadata = {
  title: "Study · ApexFun",
};

export default function StudyCardPage() {
  return (
    <StudyDrillTransition>
      <StudyLoaded view="card" />
    </StudyDrillTransition>
  );
}
