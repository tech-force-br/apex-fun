import { StudyPending } from "@/components/study-gate";

/**
 * Instant loading shell for /study.
 * The study layout waits on the catalog and the account rows. Without this the
 * browser keeps the previous document on screen, so a refresh of a deep study
 * URL can paint that old page before this route streams in.
 */
export default function StudyLoading() {
  return <StudyPending />;
}
