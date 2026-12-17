import { z } from "zod";

export const ISSUES = [
  "none",
  "late",
  "check_time",
  "detention",
  "breakdown",
  "other",
] as const;

/**
 * What we want the model to extract from a driver/broker message.
 * Every field is nullable: if the message doesn't contain it, the model must
 * return null instead of inventing a value (that's how we measure hallucination).
 */
export const LoadSchema = z.object({
  loadNumber: z.string().nullable(),
  pickupLocation: z.string().nullable(),
  pickupTime: z.string().nullable(),
  deliveryLocation: z.string().nullable(),
  deliveryTime: z.string().nullable(),
  issue: z.enum(ISSUES),
});

export type Load = z.infer<typeof LoadSchema>;
export const FIELDS = Object.keys(LoadSchema.shape) as (keyof Load)[];

/** JSON schema passed to Ollama's `format` parameter (constrained decoding). */
export function jsonSchemaForOllama(): Record<string, unknown> {
  const js = z.toJSONSchema(LoadSchema) as Record<string, unknown>;
  delete js["$schema"];
  return js;
}
