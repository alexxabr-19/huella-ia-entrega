import { describe, expect, it } from "vitest";

import { INSUFFICIENT_MESSAGE, resolveReply, type CatalogSource } from "@/lib/grounding";

const catalog: CatalogSource[] = [
  { id: "a", title: "Agua", publisher: "Org", url: "https://example.org/agua" },
];

describe("resolveReply", () => {
  it("shows an answer only with a source from the catalog", () => {
    const reply = resolveReply({ status: "answered", answer: "Agua fresca.", source_ids: ["a"] }, catalog);
    expect(reply).toEqual({
      kind: "answer",
      content: "Agua fresca.",
      sources: [{ title: "Agua", publisher: "Org", url: "https://example.org/agua" }],
    });
  });

  it("turns an answer with invented or missing sources into an honest error", () => {
    for (const source_ids of [[], ["inventada"]]) {
      const reply = resolveReply({ status: "answered", answer: "Dato inventado.", source_ids }, catalog);
      expect(reply).toEqual({ kind: "insufficient", content: INSUFFICIENT_MESSAGE, sources: [] });
    }
  });

  it("removes links that are not in the catalog", () => {
    const reply = resolveReply(
      { status: "answered", answer: "Lee [esto](https://falso.com/x) y https://otro.com/y hoy.", source_ids: ["a"] },
      catalog,
    );
    expect(reply.content).toBe("Lee esto y hoy.");
  });

  it("sends diagnosis or medication requests to a vet without sources", () => {
    const reply = resolveReply({ status: "vet", answer: "Consulta a un veterinario.", source_ids: ["a"] }, catalog);
    expect(reply).toEqual({ kind: "vet", content: "Consulta a un veterinario.", sources: [] });
  });
});
