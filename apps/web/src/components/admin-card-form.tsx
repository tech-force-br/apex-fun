"use client";

import { Fragment, useId, useState } from "react";
import { CheckResult, RunSpinner } from "@/components/check-result";
import { useMockAuth } from "@/components/mock-auth-provider";
import { adminCopy } from "@/lib/admin-copy";
import { previewHiddenTest } from "@/lib/exercise-check-action";
import { syncSessionCookie } from "@/lib/mock-auth";
import type { ExerciseCheck } from "@/lib/score-run";
import {
  emptyHiddenTest,
  emptyValueReplacement,
  moveById,
  useCompileFailTests,
  type CardDraft,
  type ExerciseDraft,
  type SaveIssue,
  type TheoryDraft,
} from "@/lib/curriculum-store";
import type { HiddenTest, ValueReplacement } from "@/lib/curriculum";
import {
  AdminForm,
  Field,
  LocalizedFields,
  MoveButtons,
  TextInput,
} from "@/components/admin-fields";
import { CodeEditor } from "@/components/code-editor";
import { useLocale } from "@/components/locale-provider";

export function AdminCardForm({
  title,
  initial,
  issues,
  saving,
  saved,
  onDirty,
  onSave,
  onRemove,
}: {
  title: string;
  initial: CardDraft;
  issues: SaveIssue[];
  saving: boolean;
  saved: boolean;
  onDirty: () => void;
  onSave: (draft: CardDraft) => void;
  onRemove?: () => void;
}) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [draft, setDraft] = useState(initial);

  function setTheory(next: TheoryDraft) {
    onDirty();
    setDraft(next);
  }

  function setExercise(next: ExerciseDraft) {
    onDirty();
    setDraft(next);
  }

  return (
    <AdminForm
      title={title}
      issueMessages={issues.map((issue) => copy.issue(issue))}
      saveLabel={copy.save}
      savingLabel={copy.saving}
      savedLabel={copy.saved}
      saving={saving}
      saved={saved}
      removeLabel={copy.remove}
      onSave={() => onSave(draft)}
      onRemove={onRemove}
    >
      {draft.type === "theory" ? (
        <TheoryFields draft={draft} onChange={setTheory} />
      ) : (
        <ExerciseFields draft={draft} onChange={setExercise} />
      )}
    </AdminForm>
  );
}

function TheoryFields({
  draft,
  onChange,
}: {
  draft: TheoryDraft;
  onChange: (draft: TheoryDraft) => void;
}) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const sampleId = useId();

  return (
    <>
      <LocalizedFields
        enLabel={copy.bodyEn}
        ptLabel={copy.bodyPt}
        value={draft.bodies}
        control="rich"
        onChange={(bodies) => onChange({ ...draft, bodies })}
      />
      <Field label={copy.sampleApex} htmlFor={sampleId}>
        <div className="mt-1.5">
          <CodeEditor
            id={sampleId}
            initialValue={draft.sampleApex}
            label={copy.sampleApex}
            minHeight="9rem"
            onChange={(sampleApex) => onChange({ ...draft, sampleApex })}
          />
        </div>
      </Field>
    </>
  );
}

function ExerciseFields({
  draft,
  onChange,
}: {
  draft: ExerciseDraft;
  onChange: (draft: ExerciseDraft) => void;
}) {
  const { locale } = useLocale();
  const { session } = useMockAuth();
  const compileFail = useCompileFailTests();
  const copy = adminCopy[locale];
  const [runningId, setRunningId] = useState<string | null>(null);
  const [previewResults, setPreviewResults] = useState<
    Record<string, ExerciseCheck>
  >({});
  const locked = runningId !== null;

  async function runPreview(test: HiddenTest) {
    if (locked) return;
    syncSessionCookie(session);
    setRunningId(test.id);
    try {
      const next = await previewHiddenTest(test, compileFail, locale);
      setPreviewResults((current) => ({ ...current, [test.id]: next }));
    } finally {
      setRunningId(null);
    }
  }

  function patchTest(index: number, next: HiddenTest) {
    const hiddenTests = draft.hiddenTests.slice();
    hiddenTests[index] = next;
    onChange({ ...draft, hiddenTests });
  }

  function moveTest(id: string, direction: -1 | 1) {
    onChange({
      ...draft,
      hiddenTests: moveById(draft.hiddenTests, id, direction),
    });
  }

  return (
    <>
      <LocalizedFields
        enLabel={copy.promptEn}
        ptLabel={copy.promptPt}
        value={draft.prompts}
        control="rich"
        onChange={(prompts) => onChange({ ...draft, prompts })}
      />

      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium tracking-wide text-muted uppercase">
            {copy.hiddenTests}
          </h3>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                hiddenTests: [...draft.hiddenTests, emptyHiddenTest()],
              })
            }
            className="cursor-pointer rounded-md border border-dashed border-line bg-white px-2.5 py-1 text-xs font-bold text-muted hover:border-accent hover:text-ink"
          >
            {copy.addTest}
          </button>
        </div>

        <ol className="mt-3 space-y-4">
          {draft.hiddenTests.map((test, index) => (
            <li
              key={test.id}
              className="space-y-3 rounded-lg border border-line bg-space p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">
                  {copy.testN(index + 1)}
                </p>
                <div className="flex items-center gap-2">
                  <MoveButtons
                    upLabel={copy.moveUp}
                    downLabel={copy.moveDown}
                    disableUp={index === 0}
                    disableDown={index === draft.hiddenTests.length - 1}
                    onUp={() => moveTest(test.id, -1)}
                    onDown={() => moveTest(test.id, 1)}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...draft,
                        hiddenTests: draft.hiddenTests.filter(
                          (_, i) => i !== index,
                        ),
                      })
                    }
                    className="cursor-pointer text-xs text-muted hover:text-ink"
                  >
                    {copy.remove}
                  </button>
                </div>
              </div>

              <ValueReplacements
                test={test}
                locked={locked}
                onChange={(replacements) =>
                  patchTest(index, { ...test, replacements })
                }
              />

              <Field label={copy.checkApex} htmlFor={`${test.id}-check`}>
                <div className="mt-1.5">
                  <div
                    className={locked ? "pointer-events-none opacity-60" : undefined}
                    aria-busy={locked}
                  >
                    <CodeEditor
                      id={`${test.id}-check`}
                      key={`${test.id}-check`}
                      initialValue={test.checkApex}
                      readOnly={locked}
                      label={copy.checkApex}
                      minHeight="9rem"
                      onChange={(checkApex) =>
                        patchTest(index, { ...test, checkApex })
                      }
                    />
                  </div>
                </div>
              </Field>
              <LocalizedFields
                enLabel={copy.testMessageEn}
                ptLabel={copy.testMessagePt}
                value={test.messages}
                control="plain"
                rows={3}
                onChange={(messages) => patchTest(index, { ...test, messages })}
              />

              <TestPreview
                editorKey={test.id}
                previewCode={test.previewCode}
                busy={runningId === test.id}
                locked={locked}
                result={previewResults[test.id]}
                onChange={(previewCode) =>
                  patchTest(index, { ...test, previewCode })
                }
                onRun={() => void runPreview(test)}
              />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function ValueReplacements({
  test,
  locked,
  onChange,
}: {
  test: HiddenTest;
  locked: boolean;
  onChange: (replacements: ValueReplacement[]) => void;
}) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const stored = test.replacements;
  const blankId = `${test.id}-replacement`;
  const showingBlank = stored.length === 0;
  const rows = showingBlank
    ? [{ id: blankId, name: "", value: "" }]
    : stored;
  const stepButton =
    "inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-dashed border-line bg-white text-lg font-bold text-muted hover:border-accent hover:text-ink disabled:cursor-not-allowed disabled:opacity-40";

  function write(next: ValueReplacement[]) {
    onChange(next);
  }

  function patchRow(rowIndex: number, next: ValueReplacement) {
    if (showingBlank) {
      write([next]);
      return;
    }
    const replacements = stored.slice();
    replacements[rowIndex] = next;
    write(replacements);
  }

  function addAfter(rowIndex: number) {
    const created = emptyValueReplacement();
    if (showingBlank) {
      write([{ id: blankId, name: "", value: "" }, created]);
      return;
    }
    const replacements = stored.slice();
    replacements.splice(rowIndex + 1, 0, created);
    write(replacements);
  }

  function removeRow(rowIndex: number) {
    if (rows.length === 1) {
      if (!showingBlank) write([]);
      return;
    }
    write(stored.filter((_, index) => index !== rowIndex));
  }

  return (
    <div
      className={`space-y-2 ${locked ? "pointer-events-none opacity-60" : ""}`}
      aria-busy={locked}
    >
      <h4 className="text-sm text-ink">{copy.replacements}</h4>
      <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_auto] items-center gap-x-3 gap-y-1.5 text-xs text-muted">
        <span>{copy.replacementVariable}</span>
        <span>{copy.replacementValue}</span>
        {/* In flow on purpose. An sr-only label is position:absolute and would not hold this cell, so the first input would sit on the header row. */}
        <span aria-hidden="true" />
        {rows.map((row, rowIndex) => (
          <Fragment key={row.id}>
            <TextInput
              id={`${row.id}-name`}
              value={row.name}
              bare
              mono
              disabled={locked}
              placeholder="car"
              ariaLabel={copy.replacementVariable}
              onChange={(name) => patchRow(rowIndex, { ...row, name })}
            />
            <TextInput
              id={`${row.id}-value`}
              value={row.value}
              bare
              mono
              disabled={locked}
              placeholder="'Toyota'"
              ariaLabel={copy.replacementValue}
              onChange={(value) => patchRow(rowIndex, { ...row, value })}
            />
            <span className="flex shrink-0 justify-end gap-1">
              <button
                type="button"
                disabled={locked}
                aria-label={
                  rows.length === 1 ? copy.clearReplacement : copy.remove
                }
                onClick={() => removeRow(rowIndex)}
                className={stepButton}
              >
                −
              </button>
              <button
                type="button"
                disabled={locked}
                aria-label={copy.addReplacement}
                onClick={() => addAfter(rowIndex)}
                className={stepButton}
              >
                +
              </button>
            </span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export function TestPreview({
  editorKey,
  previewCode,
  busy,
  locked,
  result,
  onChange,
  onRun,
}: {
  editorKey: string;
  previewCode: string;
  busy: boolean;
  locked: boolean;
  result: ExerciseCheck | undefined;
  onChange: (previewCode: string) => void;
  onRun: () => void;
}) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const previewId = useId();

  return (
    <div className="space-y-3 rounded-md border border-line bg-white p-3">
      <h4 className="text-sm font-medium tracking-wide text-muted uppercase">
        {copy.preview}
      </h4>
      <Field label={copy.previewCode} htmlFor={previewId}>
        <div
          className={`mt-1.5 ${locked ? "pointer-events-none opacity-60" : ""}`}
          aria-busy={locked}
        >
          <CodeEditor
            id={previewId}
            key={editorKey}
            initialValue={previewCode}
            readOnly={locked}
            label={copy.previewCode}
            minHeight="9rem"
            onChange={onChange}
          />
        </div>
      </Field>
      <button
        type="button"
        onClick={onRun}
        disabled={locked}
        aria-busy={busy}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-bold text-ink hover:bg-space"
      >
        {busy ? <RunSpinner /> : null}
        {busy ? copy.previewChecking : copy.previewRun}
      </button>
      {busy ? (
        <p className="text-sm text-muted" role="status">
          {copy.previewChecking}
        </p>
      ) : result ? (
        <CheckResult
          passed={result.passed}
          unavailable={result.unavailable}
          message={result.message}
          log={result.log}
          logLabel={copy.log}
        />
      ) : null}
    </div>
  );
}
