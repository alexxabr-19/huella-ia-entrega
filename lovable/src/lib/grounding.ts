// Decides what the assistant is allowed to show: an answer only counts when it
// cites at least one source from our own catalog. Anything else becomes an honest
// "not enough information" reply, and links outside the catalog are removed.
export type ReplyKind = "answer" | "insufficient" | "vet";

export type SourceRef = { title: string; publisher: string; url: string };

export interface CatalogSource extends SourceRef {
  id: string;
}

export interface ResolvedReply {
  kind: ReplyKind;
  content: string;
  sources: SourceRef[];
}

export const INSUFFICIENT_MESSAGE =
  "No tengo información suficiente y verificada para responder esa pregunta, así que prefiero no inventar una respuesta. Puedes reformularla o consultarlo con un veterinario.";

export const VET_MESSAGE =
  "No puedo hacer diagnósticos ni recomendar medicamentos. Para esto lo más seguro es consultar a un veterinario.";

export function parseDraft(raw: string): Record<string, unknown> | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(raw.slice(start, end + 1));
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function stripUnknownLinks(text: string, allowed: Set<string>): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match: string, label: string, url: string) =>
      allowed.has(url) ? match : label,
    )
    .replace(/(?<!\]\()\bhttps?:\/\/[^\s)]+/gi, (url) => (allowed.has(url) ? url : ""))
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function resolveReply(
  draft: Record<string, unknown>,
  catalog: readonly CatalogSource[],
): ResolvedReply {
  const status = draft["status"];
  const answer = typeof draft["answer"] === "string" ? draft["answer"].trim() : "";
  const allowedUrls = new Set(catalog.map((s) => s.url));

  if (status === "vet") {
    return { kind: "vet", content: stripUnknownLinks(answer, allowedUrls) || VET_MESSAGE, sources: [] };
  }

  const ids = Array.isArray(draft["source_ids"]) ? draft["source_ids"] : [];
  const seen = new Set<string>();
  const sources: SourceRef[] = [];
  for (const id of ids) {
    if (typeof id !== "string" || seen.has(id)) continue;
    const match = catalog.find((s) => s.id === id);
    if (!match) continue;
    seen.add(id);
    sources.push({ title: match.title, publisher: match.publisher, url: match.url });
  }

  const content = stripUnknownLinks(answer, allowedUrls);
  if (status !== "answered" || !content || sources.length === 0) {
    return { kind: "insufficient", content: INSUFFICIENT_MESSAGE, sources: [] };
  }
  return { kind: "answer", content, sources };
}
