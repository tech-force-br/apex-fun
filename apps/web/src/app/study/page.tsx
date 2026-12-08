import { StudyDrillTransition } from "@/components/study-drill-transition";
import { StudyLoaded } from "@/components/study-loaded";

export const metadata = {
  title: "Study · ApexFun",
};

export default function StudyPage() {
  return (
    <StudyDrillTransition>
      <StudyLoaded view="map" />
    </StudyDrillTransition>
  );
}
