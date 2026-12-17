const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";

export interface ChatParams {
  model: string;
  system: string;
  user: string;
  temperature: number;
  topP?: number;
  /** JSON schema => constrained decoding. Omit to rely on the prompt only. */
  format?: Record<string, unknown>;
}

export interface ChatResult {
  content: string;
  ms: number;
}

export async function chat(p: ChatParams): Promise<ChatResult> {
  const started = performance.now();
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: p.model,
      stream: false,
      ...(p.format ? { format: p.format } : {}),
      options: {
        temperature: p.temperature,
        top_p: p.topP ?? 0.9,
        // no fixed seed on purpose: we WANT to see sampling variance
      },
      messages: [
        { role: "system", content: p.system },
        { role: "user", content: p.user },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as { message: { content: string } };
  return { content: data.message.content, ms: Math.round(performance.now() - started) };
}
