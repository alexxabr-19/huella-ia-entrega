import { KNOWLEDGE } from "./knowledge.server";

export type ChatTurn = { role: "system" | "user" | "assistant"; content: string };

export type ModelResult =
  | { ok: true; text: string }
  | { ok: false; reason: "not_configured" | "provider" };

export function buildSystemPrompt(): string {
  const catalog = KNOWLEDGE.map(
    (k) => `### ${k.id} — ${k.topic} (${k.publisher})\n${k.facts.map((f) => `- ${f}`).join("\n")}`,
  ).join("\n\n");

  return `Eres Huella IA, un asistente en español sobre cuidado básico de perros y gatos.

REGLAS ESTRICTAS:
1. Responde SOLO con la información de la sección FUENTES. No uses conocimiento propio ni completes vacíos.
2. Si las FUENTES no bastan para responder, usa el estado "insufficient". Nunca inventes datos, cifras, nombres ni enlaces.
3. No haces diagnósticos, no interpretas síntomas como enfermedades y no recomiendas medicamentos, dosis ni tratamientos. Si te lo piden, o si describen una urgencia, usa el estado "vet" y sugiere acudir a un veterinario.
4. No escribas enlaces en el texto de la respuesta; las fuentes se muestran aparte.
5. Los textos entre corchetes como [correo oculto] son datos personales ocultados: ignóralos y nunca pidas datos personales.
6. Escribe claro y breve, en español neutro, con markdown sencillo (párrafos cortos y listas).

FORMATO: devuelve únicamente un objeto JSON, sin texto adicional:
{"status": "answered" | "insufficient" | "vet", "answer": "texto en markdown", "source_ids": ["id-de-fuente"]}
- "answered": incluye en source_ids todas las fuentes que respaldan la respuesta, y al menos una.
- "insufficient" o "vet": source_ids vacío.

FUENTES:
${catalog}`;
}

// The key stays on the server: this module is never imported by browser code.
export async function callModel(messages: ChatTurn[]): Promise<ModelResult> {
  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) return { ok: false, reason: "not_configured" };
  const model = process.env["OPENROUTER_MODEL"] || "openrouter/free";

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, temperature: 0.2 }),
    });
    if (!response.ok) {
      console.error("[assistant] OpenRouter error", response.status, await response.text());
      return { ok: false, reason: "provider" };
    }
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const text = payload.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.trim()) return { ok: false, reason: "provider" };
    return { ok: true, text };
  } catch (error) {
    console.error("[assistant] OpenRouter request failed", error);
    return { ok: false, reason: "provider" };
  }
}
