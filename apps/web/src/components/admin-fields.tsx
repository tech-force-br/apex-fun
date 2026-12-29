"use client";

import { useId, type ReactNode } from "react";
import { RunSpinner } from "@/components/check-result";
import { RichTextEditor } from "@/components/rich-text-editor";
import type { LocalizedText } from "@/lib/curriculum";

const fieldControlClassName =
  "w-full rounded-md border border-line bg-white px-3 py-2.5 text-ink outline-none placeholder:text-muted/80 focus:border-accent focus:ring-2 focus:ring-accent/30";

export const fieldClassName = `mt-1.5 ${fieldControlClassName}`;

export const textareaClassName = `${fieldClassName} min-h-32 resize-y`;

export const monoTextareaClassName = `${textareaClassName} font-mono text-sm`;

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="block text-sm text-muted">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  ariaLabel,
  mono,
  bare,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  mono?: boolean;
  bare?: boolean;
  disabled?: boolean;
}) {
  return (
    <input
      id={id}
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      disabled={disabled}
      spellCheck={mono ? false : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={`${bare ? "" : "mt-1.5 "}min-w-0 ${fieldControlClassName}${mono ? " font-mono text-sm" : ""}`}
    />
  );
}

export function LocalizedFields({
  enLabel,
  ptLabel,
  value,
  onChange,
  control = "text",
  rows,
}: {
  enLabel: string;
  ptLabel: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  control?: "text" | "plain" | "rich";
  rows?: number;
}) {
  const enId = useId();
  const ptId = useId();

  return (
    <>
      <LocaleField
        id={enId}
        label={enLabel}
        value={value.en}
        control={control}
        rows={rows}
        onChange={(en) => onChange({ ...value, en })}
      />
      <LocaleField
        id={ptId}
        label={ptLabel}
        value={value["pt-BR"]}
        control={control}
        rows={rows}
        onChange={(pt) => onChange({ ...value, "pt-BR": pt })}
      />
    </>
  );
}

function LocaleField({
  id,
  label,
  value,
  control,
  rows,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  control: "text" | "plain" | "rich";
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label} htmlFor={id}>
      {control === "rich" ? (
        <RichTextEditor id={id} value={value} onChange={onChange} />
      ) : control === "plain" ? (
        <TextArea id={id} value={value} rows={rows} onChange={onChange} />
      ) : (
        <TextInput id={id} value={value} onChange={onChange} />
      )}
    </Field>
  );
}

export function TextArea({
  id,
  value,
  onChange,
  mono,
  rows,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  mono?: boolean;
  rows?: number;
}) {
  return (
    <textarea
      id={id}
      value={value}
      rows={rows}
      onChange={(event) => onChange(event.target.value)}
      className={mono ? monoTextareaClassName : textareaClassName}
      spellCheck={!mono}
    />
  );
}

export function AdminForm({
  title,
  issueMessages,
  saveLabel,
  savingLabel,
  savedLabel,
  saving = false,
  saved = false,
  removeLabel,
  onSave,
  onRemove,
  children,
}: {
  title: string;
  issueMessages: string[];
  saveLabel: string;
  savingLabel?: string;
  savedLabel?: string;
  saving?: boolean;
  saved?: boolean;
  removeLabel: string;
  onSave: () => void;
  onRemove?: () => void;
  children: ReactNode;
}) {
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (saving) return;
        onSave();
      }}
    >
      <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>
      {children}
      <IssueList messages={issueMessages} />
      <AdminFormActions
        saveLabel={saveLabel}
        savingLabel={savingLabel}
        savedLabel={savedLabel}
        saving={saving}
        saved={saved}
        removeLabel={removeLabel}
        onSave={onSave}
        onRemove={onRemove}
      />
    </form>
  );
}

export function AdminFormActions({
  saveLabel,
  savingLabel,
  savedLabel,
  saving = false,
  saved = false,
  removeLabel,
  onSave,
  onRemove,
}: {
  saveLabel: string;
  savingLabel?: string;
  savedLabel?: string;
  saving?: boolean;
  saved?: boolean;
  removeLabel: string;
  onSave: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        aria-busy={saving}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-[#014486] disabled:opacity-100 ${
          saving ? "pointer-events-none" : ""
        }`}
      >
        {saving ? <RunSpinner /> : null}
        {saving && savingLabel ? savingLabel : saveLabel}
      </button>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          disabled={saving}
          className={`cursor-pointer rounded-md border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink hover:bg-space disabled:opacity-100 ${
            saving ? "pointer-events-none" : ""
          }`}
        >
          {removeLabel}
        </button>
      ) : null}
      {saved && savedLabel ? (
        <p className="text-sm font-bold text-accent-deep" role="status">
          {savedLabel}
        </p>
      ) : null}
    </div>
  );
}

export function IssueList({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <ul className="space-y-1 text-sm font-bold text-[#ba0517]" role="alert">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

export function MoveButtons({
  upLabel,
  downLabel,
  onUp,
  onDown,
  disableUp,
  disableDown,
}: {
  upLabel: string;
  downLabel: string;
  onUp: () => void;
  onDown: () => void;
  disableUp?: boolean;
  disableDown?: boolean;
}) {
  const btn =
    "cursor-pointer rounded-md border border-line bg-white px-1.5 py-0.5 text-xs text-muted hover:border-accent hover:text-ink disabled:opacity-40";
  return (
    <span className="flex shrink-0 gap-1">
      <button
        type="button"
        className={btn}
        aria-label={upLabel}
        disabled={disableUp}
        onClick={(event) => {
          event.stopPropagation();
          onUp();
        }}
      >
        ▲
      </button>
      <button
        type="button"
        className={btn}
        aria-label={downLabel}
        disabled={disableDown}
        onClick={(event) => {
          event.stopPropagation();
          onDown();
        }}
      >
        ▼
      </button>
    </span>
  );
}
