"use client";

const fieldClassName =
  "w-full rounded-md border border-line bg-white py-2.5 pl-3 pr-24 text-ink outline-none placeholder:text-muted/80 focus:border-accent focus:ring-2 focus:ring-accent/30";

export function PasswordField({
  id,
  label,
  name,
  value,
  autoComplete,
  visible,
  showLabel,
  hideLabel,
  onChange,
  onVisibleChange,
  hint,
}: {
  id: string;
  label: string;
  name: string;
  value: string;
  autoComplete: string;
  visible: boolean;
  showLabel: string;
  hideLabel: string;
  onChange: (value: string) => void;
  onVisibleChange: (visible: boolean) => void;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm text-muted" htmlFor={id}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClassName}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-1 my-1 rounded px-2 text-sm font-bold text-accent-deep hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => onVisibleChange(!visible)}
        >
          {visible ? hideLabel : showLabel}
        </button>
      </div>
      {hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}
    </div>
  );
}
