/** Shared readers for Supabase JSON. One bad item rejects the list. */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

export function text(value: unknown) {
  return typeof value === "string" ? value : null;
}

export function whole(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

/** A to-one embed is an object. A to-many embed is an array. */
export function embedded(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (isRecord(value)) return [value];
  return [];
}

/** Every item must parse. One failure rejects the list. */
export function allParsed<T>(items: readonly (T | null)[]): T[] | null {
  const out: T[] = [];
  for (const item of items) {
    if (item == null) return null;
    out.push(item);
  }
  return out;
}
