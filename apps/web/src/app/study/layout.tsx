import type { ReactNode } from "react";
import { SignedInFrame } from "@/components/signed-in-frame";
import { StudyCurriculumError } from "@/components/study-gate";
import { loadSavedProgress } from "@/lib/progress-db";
import { StudyProgressProvider } from "@/lib/study-progress";

export default async function StudyLayout({ children }: { children: ReactNode }) {
  const saved = await loadSavedProgress();

  return (
    <SignedInFrame>
      {saved.ok ? (
        <StudyProgressProvider initial={saved.progress}>{children}</StudyProgressProvider>
      ) : (
        <StudyCurriculumError />
      )}
    </SignedInFrame>
  );
}
