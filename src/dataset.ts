import { readFileSync } from "node:fs";
import { z } from "zod";
import { LoadSchema } from "./schema.js";

const ItemSchema = z.object({
  id: z.string(),
  difficulty: z.enum(["easy", "hard"]),
  message: z.string(),
  expected: LoadSchema,
});
export type Item = z.infer<typeof ItemSchema>;

export function loadDataset(path = "data/messages.json"): Item[] {
  const items = z.array(ItemSchema).parse(JSON.parse(readFileSync(path, "utf8")));
  if (items.length === 0) throw new Error("Dataset is empty");
  return items;
}
