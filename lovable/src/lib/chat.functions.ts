import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { buildSystemPrompt, callModel, type ChatTurn } from "./assistant.server";
import { parseDraft, resolveReply } from "./grounding";
import { KNOWLEDGE } from "./knowledge.server";
import { redactPersonalData } from "./privacy";

export type SendError = "not_configured" | "provider" | "invalid" | "not_found" | "save";
export type SendResult = { ok: true; conversationId: string } | { ok: false; error: SendError };

const inputSchema = z.object({
  conversationId: z.string().uuid().optional(),
  question: z.string().trim().min(1).max(1500),
  redactions: z.number().int().min(0).max(100).default(0),
});

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data, context }): Promise<SendResult> => {
    const { supabase, userId } = context;
    // Second pass on the server, in case the browser check was skipped.
    const safe = redactPersonalData(data.question);
    const redactions = data.redactions + safe.count;

    const history: ChatTurn[] = [];
    if (data.conversationId) {
      const { data: conversation } = await supabase
        .from("conversations")
        .select("id")
        .eq("id", data.conversationId)
        .maybeSingle();
      if (!conversation) return { ok: false, error: "not_found" };

      const { data: previous, error } = await supabase
        .from("messages")
        .select("role, content, created_at, id")
        .eq("conversation_id", data.conversationId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(30);
      if (error) return { ok: false, error: "save" };
      for (const row of (previous ?? []).reverse()) {
        history.push({ role: row.role === "assistant" ? "assistant" : "user", content: row.content });
      }
    }

    const result = await callModel([
      { role: "system", content: buildSystemPrompt() },
      ...history,
      { role: "user", content: safe.text },
    ]);
    if (!result.ok) return { ok: false, error: result.reason };

    const draft = parseDraft(result.text);
    if (!draft) return { ok: false, error: "invalid" };
    const reply = resolveReply(draft, KNOWLEDGE);

    let conversationId = data.conversationId;
    if (!conversationId) {
      const { data: created, error } = await supabase
        .from("conversations")
        .insert({ user_id: userId, title: safe.text.slice(0, 70) })
        .select("id")
        .single();
      if (error || !created) {
        console.error("[chat] could not create conversation", error);
        return { ok: false, error: "save" };
      }
      conversationId = created.id;
    }

    const now = Date.now();
    const { error: insertError } = await supabase.from("messages").insert([
      {
        conversation_id: conversationId,
        user_id: userId,
        role: "user",
        kind: "text",
        content: safe.text,
        sources: [],
        redactions,
        created_at: new Date(now).toISOString(),
      },
      {
        conversation_id: conversationId,
        user_id: userId,
        role: "assistant",
        kind: reply.kind,
        content: reply.content,
        sources: reply.sources,
        redactions: 0,
        created_at: new Date(now + 1).toISOString(),
      },
    ]);
    if (insertError) {
      console.error("[chat] could not save messages", insertError);
      if (!data.conversationId) await supabase.from("conversations").delete().eq("id", conversationId);
      return { ok: false, error: "save" };
    }

    await supabase
      .from("conversations")
      .update({ updated_at: new Date(now).toISOString() })
      .eq("id", conversationId);

    return { ok: true, conversationId };
  });
