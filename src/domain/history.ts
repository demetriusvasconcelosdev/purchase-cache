export type Purchase = { id: string; cents: number };
export type Snapshot = { savedAt: number; items: Purchase[] };
export const lifetime = 72 * 3600 * 1000;
export function purchases(input: unknown): Purchase[] {
  if (!Array.isArray(input)) throw new TypeError("Invalid history");
  return input.map((row) => {
    if (
      !row ||
      typeof row.id !== "string" ||
      !row.id.trim() ||
      !Number.isSafeInteger(row.cents) ||
      row.cents < 0
    )
      throw new TypeError("Invalid purchase");
    return { id: row.id, cents: row.cents };
  });
}
export function restore(raw: string, now: number) {
  const data = JSON.parse(raw);
  if (
    !Number.isSafeInteger(data.savedAt) ||
    data.savedAt > now ||
    now - data.savedAt >= lifetime
  )
    throw new RangeError("Stale snapshot");
  return purchases(data.items);
}
