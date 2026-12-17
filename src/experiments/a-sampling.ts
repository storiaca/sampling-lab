// Experiment A: how do temperature and model size affect accuracy, validity,
// hallucination and consistency? (constrained decoding, same prompt)
import { MODELS, openOutput, runGrid } from "../run.js";

const TEMPERATURES = [0, 0.7, 1.2];
const REPEATS = Number(process.env.REPEATS ?? 5);

const write = openOutput("a.jsonl");
for (const model of MODELS) {
  for (const temperature of TEMPERATURES) {
    await runGrid({
      experiment: "A",
      method: "constrained",
      cfg: { model, temperature, constrained: true },
      repeats: REPEATS,
      write,
    });
  }
}
