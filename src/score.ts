import { FIELDS, type Load } from "./schema.js";

export interface Score {
  /** fields that match the expected value */
  correct: number;
  total: number;
  /** expected null, but the model returned a value (invented information) */
  hallucinated: number;
}

const norm = (v: string | null): string | null =>
  v === null ? null : v.toLowerCase().replace(/\s+/g, " ").trim();

export function score(expected: Load, actual: Load | null): Score {
  const total = FIELDS.length;
  if (!actual) return { correct: 0, total, hallucinated: 0 };

  let correct = 0;
  let hallucinated = 0;
  for (const f of FIELDS) {
    const e = expected[f];
    const a = actual[f];
    if (norm(e) === norm(a)) correct++;
    else if (e === null && a !== null) hallucinated++;
  }
  return { correct, total, hallucinated };
}

/** Stable string form of a result, used to count distinct outputs across repeats. */
export function fingerprint(l: Load | null): string {
  return l ? JSON.stringify(FIELDS.map((f) => norm(l[f] as string | null))) : "INVALID";
}
