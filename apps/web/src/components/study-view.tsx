"use client";

import { ModuleGlyph, ModuleStop, type ModuleStopConnector } from "@/components/study-row";
import { StudyResetProgress } from "@/components/study-reset-progress";
import { useLocale } from "@/components/locale-provider";
import type { CurriculumModule } from "@/lib/curriculum";
import { useUnlockAll } from "@/lib/student-view";
import { markCurrentModule, moduleStopState, type ModuleStopState } from "@/lib/module-stop";
import { studyCopy } from "@/lib/study-copy";
import type { Locale } from "@/lib/locale";
import { useFinishedCards, useFirstAttempts, useModuleAttempt } from "@/lib/study-progress";

/** Modules per row on the study map. The path snakes back on the next row. */
const MAP_COLUMNS = 4;

function snakeCell(
  index: number,
  columns: number,
  count: number,
): { row: number; column: number; connector: ModuleStopConnector | null } {
  const row = Math.floor(index / columns);
  const indexInRow = index % columns;
  const reversed = row % 2 === 1;
  const column = reversed ? columns - indexInRow : indexInRow + 1;
  const nextIndex = index + 1;
  if (nextIndex >= count) return { row, column, connector: null };

  const nextSameRow = Math.floor(nextIndex / columns) === row;
  return {
    row,
    column,
    connector: nextSameRow ? (reversed ? "left" : "right") : "down",
  };
}

export function StudyView({ modules }: { modules: CurriculumModule[] }) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const unlockAll = useUnlockAll();
  const finished = useFinishedCards();
  const firstClean = useFirstAttempts();
  const stops = markCurrentModule(
    modules.map((item, index) => ({
      item,
      state: moduleStopState(item, finished, firstClean, unlockAll),
      cell: snakeCell(index, MAP_COLUMNS, modules.length),
    })),
  );

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <header className="border-b border-line pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="module-list-label" className="text-3xl font-bold tracking-tight text-ink">
            {copy.title}
          </h1>
          {unlockAll ? <StudyResetProgress /> : null}
        </div>
      </header>

      <ol
        className="mt-8 grid gap-x-3 gap-y-10 sm:gap-x-8 sm:gap-y-14"
        style={{ gridTemplateColumns: `repeat(${MAP_COLUMNS}, minmax(0, 1fr))` }}
        aria-labelledby="module-list-label"
      >
        {stops.map(({ item, state, cell }) => {
          return (
            <li
              key={item.id}
              className="relative"
              style={{ gridColumn: cell.column, gridRow: cell.row + 1 }}
            >
              <ModuleStopItem item={item} state={state} cell={cell} copy={copy} locale={locale} />
            </li>
          );
        })}
      </ol>
    </main>
  );
}

/** One map cell. Reads its own attempt so the hook stays at the top level. */
function ModuleStopItem({
  item,
  state,
  cell,
  copy,
  locale,
}: {
  item: CurriculumModule;
  state: ModuleStopState;
  cell: { row: number; column: number; connector: ModuleStopConnector | null };
  copy: (typeof studyCopy)[Locale];
  locale: Locale;
}) {
  const attempt = useModuleAttempt(item.id);
  return (
    <ModuleStop
      name={item.names[locale]}
      state={state}
      accessibleLabel={copy.folder}
      copy={copy}
      href={`/study/${item.id}`}
      connector={cell.connector}
      attempt={attempt}
      leading={<ModuleGlyph moduleName={item.names.en} state={state} />}
    />
  );
}
