// Experiment C: test-time compute. Does majority voting over N samples (T=0.7)
// beat a single greedy call (T=0)? And what does it cost in time?
import { loadDataset } from "../dataset.js";
import { extract } from "../extract.js";
import { MODELS, openOutput, makeRow } from "../run.js";
import { FIELDS, type Load } from "../schema.js";

const N = Number(process.env.SAMPLES ?? 5);
const REPEATS = Number(process.env.REPEATS ?? 3); // repeat the whole procedure to see its variance

function majority<T>(values: T[]): T {
  const counts = new Map<string, { v: T; n: number }>();
  for (const v of values) {
    const k = JSON.stringify(v);
    const e = counts.get(k);
    if (e) e.n++;
    else counts.set(k, { v, n: 1 });
  }
  return [...counts.values()].sort((a, b) => b.n - a.n)[0]!.v;
}

const items = loadDataset();
const write = openOutput("c.jsonl");

for (const model of MODELS) {
  for (const item of items) {
    for (let run = 0; run < REPEATS; run++) {
      // 1) single greedy call
      const single = await extract(item.message, { model, temperature: 0, constrained: true });
      write(makeRow("C", "single", { model, temperature: 0 }, item, run, single.parsed, single.validJson, single.validSchema, single.ms));

      // 2) N samples at T=0.7, per-field majority vote
      const samples: Load[] = [];
      let totalMs = 0;
      for (let i = 0; i < N; i++) {
        const s = await extract(item.message, { model, temperature: 0.7, constrained: true });
        totalMs += s.ms;
        if (s.parsed) samples.push(s.parsed);
      }
      let voted: Load | null = null;
      if (samples.length > 0) {
        voted = Object.fromEntries(
          FIELDS.map((f) => [f, majority(samples.map((s) => s[f]))]),
        ) as Load;
      }
      write(makeRow("C", "majority", { model, temperature: 0.7 }, item, run, voted, samples.length > 0, samples.length > 0, totalMs));
    }
  }
  console.log(`  done: C ${model}`);
}
