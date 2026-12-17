import { ISSUES } from "./schema.js";

export const SYSTEM_PROMPT = `You extract structured data from short messages sent by truck drivers and freight brokers.

Return ONE JSON object with exactly these keys:
- loadNumber: the load/reference number as written, or null if not present
- pickupLocation: city/place where freight is picked up, or null
- pickupTime: pickup date/time as written in the message, or null
- deliveryLocation: city/place where freight is delivered, or null
- deliveryTime: delivery date/time as written in the message, or null
- issue: one of ${ISSUES.map((i) => `"${i}"`).join(", ")}
  (none = no problem, late = running late, check_time = question about appointment/check-in time,
   detention = waiting at facility, breakdown = truck/trailer problem, other = anything else)

Rules:
- Use ONLY information that is in the message. If something is not stated, use null.
- Never invent load numbers, places or times.
- Copy times and places as they appear in the message; do not reformat them.`;

/** Extra instruction used when we do NOT use constrained decoding (experiment B). */
export const PROMPT_ONLY_SUFFIX =
  "\n\nRespond with the JSON object only. No explanation, no markdown, no code fences.";
