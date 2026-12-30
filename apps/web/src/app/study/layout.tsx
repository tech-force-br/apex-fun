import type { ReactNode } from "react";
import { SignedInFrame } from "@/components/signed-in-frame";
import { StudyCurriculumError } from "@/components/study-gate";
import { loadStudyCurriculum } from "@/lib/curriculum-db";
import { loadSavedProgress } from "@/lib/progress-db";
import {
  StudyCurriculumProvider,
  StudyTopicBodiesProvider,
} from "@/lib/study-curriculum";
import { StudyProgressProvider } from "@/lib/study-progress";

/**
 * The catalog and the account rows load once for /study.
 * Moving between cards keeps this layout, so those reads do not run again.
 */
export default async function StudyLayout({ children }: { children: ReactNode }) {
  const [saved, curriculum] = await Promise.all([
    loadSavedProgress(),
    loadStudyCurriculum(),
  ]);

  return (
    <SignedInFrame>
      {saved.ok && curriculum.ok ? (
        <StudyProgressProvider initial={saved.progress} modules={curriculum.modules}>
          <StudyCurriculumProvider modules={curriculum.modules}>
            <StudyTopicBodiesProvider>{children}</StudyTopicBodiesProvider>
          </StudyCurriculumProvider>
        </StudyProgressProvider>
      ) : (
        <StudyCurriculumError />
      )}
    </SignedInFrame>
  );
}
