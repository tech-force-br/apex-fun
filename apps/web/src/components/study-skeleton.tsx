/**
 * Placeholder blocks for a study wait. LinkedIn-style: the container of the
 * loading content holds grey bars that pulse while the real content lands.
 * Used on the card page before its topic's bodies arrive, in the topic card
 * pane and in the lesson body. See specs/05-cards-and-navigation.md and
 * specs/12-data-model.md.
 */

/** One pulsing grey bar. Width is a Tailwind class so it can vary per row. */
function SkeletonBar({
  className = "",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`block h-3 animate-pulse rounded bg-line motion-reduce:animate-none ${className}`}
    />
  );
}

/**
 * The topic card pane while the topic's bodies load. Same outer box as
 * `TopicCardPane` so the card column does not move when the real list lands.
 */
export function TopicCardPaneSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="study-card-pane max-h-64 min-h-0 w-full shrink-0 overflow-hidden rounded-lg border border-line bg-white p-3 md:max-h-none md:w-72"
    >
      <SkeletonBar className="h-4 w-2/3" />
      <div className="mt-3 space-y-1.5">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex w-full items-center gap-2 px-2.5 py-2">
            <span className="h-6 w-6 shrink-0 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
            <span className="min-w-0 flex-1 space-y-1.5">
              <SkeletonBar className="w-11/12" />
              <SkeletonBar className="h-2.5 w-1/3" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The selected card body while the topic's bodies load. A heading and a few
 * paragraph lines inside the same rounded surface the theory card uses, so the
 * lesson column keeps its shape when the real body lands.
 */
export function StudyCardBodySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-4 rounded-lg border border-line bg-white px-5 py-5 sm:px-6"
    >
      <SkeletonBar className="h-6 w-3/5" />
      <div className="mt-5 space-y-3">
        {[0, 1, 2].map((line) => (
          <SkeletonBar key={line} className={line === 2 ? "w-4/6" : "w-full"} />
        ))}
      </div>
      <div className="mt-5 space-y-3">
        <SkeletonBar className="w-full" />
        <SkeletonBar className="w-5/6" />
      </div>
    </div>
  );
}
