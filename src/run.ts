import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { loadDataset, type Item } from "./dataset.js";
import { extract, type ExtractConfig } from "./extract.js";
import { score, fingerprint } from "./score.js";
import type { Load } from "./schema.js";

export const MODELS = (process.env.MODELS ?? "llama3.2:3b,qwen2.5:7b").split(",");

export interface Row {
  experiment: string;
  method: string; // "constrained" | "prompt_only" | "single" | "majority"
  model: string;
  temperature: number;
  messageId: string;
  difficulty: string;
  run: number;
  validJson: boolean;
  validSchema: boolean;
  correct: number;
  total: number;
  hallucinated: number;
  ms: number;
  fingerprint: string;
}

export function openOutput(file: string): (row: Row) => void {
  mkdirSync("results", { recursive: true });
  const path = `results/${file}`;
  writeFileSync(path, ""); // start fresh each run
  return (row) => appendFileSync(path, JSON.stringify(row) + "\n");
}

export function makeRow(
  experiment: string,
  method: string,
  cfg: Pick<ExtractConfig, "model" | "temperature">,
  item: Item,
  run: number,
  parsed: Load | null,
  validJson: boolean,
  validSchema: boolean,
  ms: number,
): Row {
  const s = score(item.expected, parsed);
  return {
    experiment,
    method,
    model: cfg.model,
    temperature: cfg.temperature,
    messageId: item.id,
    difficulty: item.difficulty,
    run,
    validJson,
    validSchema,
    ...s,
    ms,
    fingerprint: fingerprint(parsed),
  };
}

/** Runs extract() for every dataset item `repeats` times and writes one row per call. */
export async function runGrid(opts: {
  experiment: string;
  method: string;
  cfg: ExtractConfig;
  repeats: number;
  items?: Item[];
  write: (row: Row) => void;
}): Promise<void> {
  const items = opts.items ?? loadDataset();
  for (const item of items) {
    for (let run = 0; run < opts.repeats; run++) {
      const r = await extract(item.message, opts.cfg);
      opts.write(
        makeRow(opts.experiment, opts.method, opts.cfg, item, run, r.parsed, r.validJson, r.validSchema, r.ms),
      );
    }
  }
  console.log(
    `  done: ${opts.experiment} ${opts.method} ${opts.cfg.model} T=${opts.cfg.temperature} (${items.length} msgs x ${opts.repeats})`,
  );
}
