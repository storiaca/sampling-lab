import { chat } from "./ollama.js";
import { LoadSchema, jsonSchemaForOllama, type Load } from "./schema.js";
import { SYSTEM_PROMPT, PROMPT_ONLY_SUFFIX } from "./prompt.js";

export interface ExtractConfig {
  model: string;
  temperature: number;
  topP?: number;
  /** true = pass JSON schema to Ollama; false = just ask nicely in the prompt */
  constrained: boolean;
}

export interface ExtractResult {
  raw: string;
  /** raw text parsed as JSON at all? */
  validJson: boolean;
  /** passes the zod schema (right keys, right types)? */
  validSchema: boolean;
  parsed: Load | null;
  ms: number;
}

function tryParseJson(text: string): unknown | undefined {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function extract(message: string, cfg: ExtractConfig): Promise<ExtractResult> {
  const { content, ms } = await chat({
    model: cfg.model,
    system: cfg.constrained ? SYSTEM_PROMPT : SYSTEM_PROMPT + PROMPT_ONLY_SUFFIX,
    user: message,
    temperature: cfg.temperature,
    topP: cfg.topP,
    format: cfg.constrained ? jsonSchemaForOllama() : undefined,
  });

  // Strict on purpose: no code-fence stripping, no repair. If the model wraps the JSON
  // in ```json fences, that counts as a failure - that is exactly what experiment B measures.
  const json = tryParseJson(content.trim());
  const validJson = json !== undefined;
  const schemaResult = validJson ? LoadSchema.safeParse(json) : null;

  return {
    raw: content,
    validJson,
    validSchema: schemaResult?.success ?? false,
    parsed: schemaResult?.success ? schemaResult.data : null,
    ms,
  };
}
