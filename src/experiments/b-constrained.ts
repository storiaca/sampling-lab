// Experiment B: schema-constrained decoding vs. "please return JSON" in the prompt.
// How often does the prompt-only approach produce unparseable / wrong-shape output?
import { MODELS, openOutput, runGrid } from "../run.js";

const TEMPERATURES = [0, 0.7];
const REPEATS = Number(process.env.REPEATS ?? 5);

const write = openOutput("b.jsonl");
for (const model of MODELS) {
  for (const temperature of TEMPERATURES) {
    for (const constrained of [true, false]) {
      await runGrid({
        experiment: "B",
        method: constrained ? "constrained" : "prompt_only",
        cfg: { model, temperature, constrained },
        repeats: REPEATS,
        write,
      });
    }
  }
}
