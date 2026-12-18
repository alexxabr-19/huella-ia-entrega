import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Menu, SendHorizontal, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { z } from "zod";

import { ConversationList } from "@/components/chat/ConversationList";
import { AssistantBubble, ErrorBubble, LoadingBubble, UserBubble } from "@/components/chat/MessageBubble";
import { PawMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAnonSession } from "@/hooks/use-anon-session";
import { supabase } from "@/integrations/supabase/client";
import { ERROR_TEXT, SUGGESTIONS, VET_URL, type PendingError } from "@/lib/chat-shared";
import { sendMessage } from "@/lib/chat.functions";
import type { ReplyKind } from "@/lib/grounding";
import { redactPersonalData } from "@/lib/privacy";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TITLE = "Huella IA — Asistente de cuidado para perros y gatos";
const DESCRIPTION =
  "Pregunta en español sobre cuidado dental, hidratación, ejercicio e higiene del arenero. Respuestas con fuentes verificables; no reemplaza al veterinario.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { c?: string } => {
    const c = search["c"];
    return typeof c === "string" && UUID.test(c) ? { c } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const sourcesSchema = z.array(z.object({ title: z.string(), publisher: z.string(), url: z.string() }));

function conversationsOptions(userId: string) {
  return queryOptions({
    queryKey: ["conversations", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("id, title")
        .order("updated_at", { ascending: false })
        .order("id")
        .limit(100);
      if (error) throw error;
      return data;
    },
  });
}

function messagesOptions(conversationId: string) {
  return queryOptions({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id, role, kind, content, sources, redactions")
        .eq("conversation_id", conversationId)
        .order("created_at")
        .order("id")
        .limit(500);
      if (error) throw error;
      return data.map((row) => ({
        id: row.id,
        role: row.role,
        kind: (row.kind === "insufficient" || row.kind === "vet" ? row.kind : "answer") as ReplyKind,
        content: row.content,
        redactions: row.redactions,
        sources: sourcesSchema.safeParse(row.sources).data ?? [],
      }));
    },
  });
}

type Pending = { text: string; redactions: number; error?: PendingError };

function Index() {
  const { c: conversationId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const session = useAnonSession();
  const send = useServerFn(sendMessage);

  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversations = useQuery({
    ...conversationsOptions(session.userId ?? ""),
    enabled: session.status === "ready",
  });
  const messages = useQuery({
    ...messagesOptions(conversationId ?? ""),
    enabled: session.status === "ready" && Boolean(conversationId),
  });

  const mutation = useMutation({
    mutationFn: (input: { question: string; redactions: number }) =>
      send({ data: { ...input, ...(conversationId ? { conversationId } : {}) } }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("conversations").delete().eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.removeQueries({ queryKey: ["messages", id] });
      if (id === conversationId) await navigate({ to: ".", search: {} });
    },
  });

  const busy = Boolean(pending) && !pending?.error;
  const messageCount = messages.data?.length ?? 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messageCount, pending]);

  async function ask(raw: string) {
    if (busy || session.status !== "ready") return;
    const safe = redactPersonalData(raw.trim());
    if (!safe.text) return;
    setDraft("");
    setPending({ text: safe.text, redactions: safe.count });
    try {
      const result = await mutation.mutateAsync({ question: safe.text, redactions: safe.count });
      if (!result.ok) {
        setPending({ text: safe.text, redactions: safe.count, error: result.error });
        return;
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
        queryClient.fetchQuery({ ...messagesOptions(result.conversationId), staleTime: 0 }),
      ]);
      if (result.conversationId !== conversationId) {
        await navigate({ to: ".", search: { c: result.conversationId } });
      }
      setPending(null);
    } catch {
      setPending({ text: safe.text, redactions: safe.count, error: "generic" });
    }
  }

  function openConversation(id: string | undefined) {
    setPending(null);
    setMenuOpen(false);
    void navigate({ to: ".", search: id ? { c: id } : {} });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(draft);
    }
  }

  const list = (
    <ConversationList
      items={conversations.data ?? []}
      loading={session.status === "loading" || conversations.isLoading}
      activeId={conversationId}
      onSelect={openConversation}
      onNew={() => openConversation(undefined)}
      onDelete={(id) => remove.mutate(id)}
    />
  );

  const showEmpty = !conversationId && !pending;

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Ver conversaciones">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-80 max-w-[85vw] flex-col p-4">
              <SheetHeader className="p-0 pb-2 text-left">
                <SheetTitle>Huella IA</SheetTitle>
              </SheetHeader>
              {list}
            </SheetContent>
          </Sheet>
          <PawMark className="size-9 shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate text-lg leading-tight font-bold">Huella IA</h1>
            <p className="flex items-center gap-1 text-xs font-medium text-primary">
              <Sparkles className="size-3.5 shrink-0" />
              <span className="truncate">Asistente con inteligencia artificial</span>
            </p>
          </div>
        </div>
        <Button asChild className="shrink-0 gap-2">
          <a href={VET_URL} target="_blank" rel="noopener noreferrer">
            <Stethoscope className="size-4" />
            <span className="sm:hidden">Veterinario</span>
            <span className="hidden sm:inline">Contactar a un veterinario</span>
          </a>
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 border-r bg-sidebar p-4 md:block">{list}</aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div
            role="note"
            className="border-b bg-secondary px-4 py-2 text-center text-xs text-secondary-foreground sm:text-sm"
          >
            <strong>Estás hablando con una inteligencia artificial.</strong> Huella IA no realiza diagnósticos
            ni receta medicamentos. Ante cualquier síntoma, consulta a un veterinario.
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
              {session.status === "error" && (
                <ErrorBubble
                  message="No pudimos preparar tu espacio privado de conversaciones. Revisa tu conexión e inténtalo de nuevo."
                  onRetry={session.retry}
                />
              )}

              {showEmpty && session.status !== "error" && (
                <section className="flex flex-col items-center py-6 text-center sm:py-12">
                  <PawMark className="size-16" />
                  <h2 className="mt-5 text-2xl font-bold text-balance sm:text-3xl">
                    ¿En qué te ayudo con tu perro o gato?
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    Pregúntame sobre cuidados básicos. Cada respuesta incluye las fuentes de donde sale la
                    información para que puedas comprobarla.
                  </p>
                  <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
                    {SUGGESTIONS.map((item) => (
                      <button
                        key={item.topic}
                        type="button"
                        disabled={session.status !== "ready"}
                        onClick={() => void ask(item.question)}
                        className="rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary hover:bg-secondary disabled:opacity-60"
                      >
                        <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                          {item.topic}
                        </span>
                        <span className="mt-1 block text-sm font-medium">{item.question}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {conversationId && messages.isLoading && (
                <div className="space-y-4" aria-label="Cargando conversación">
                  <Skeleton className="ml-auto h-10 w-2/3" />
                  <Skeleton className="h-28 w-5/6" />
                </div>
              )}

              {conversationId && messages.isError && (
                <ErrorBubble
                  message="No pudimos cargar esta conversación. Inténtalo de nuevo."
                  onRetry={() => void messages.refetch()}
                />
              )}

              {conversationId &&
                messages.data?.map((message) =>
                  message.role === "user" ? (
                    <UserBubble key={message.id} text={message.content} redactions={message.redactions} />
                  ) : (
                    <AssistantBubble
                      key={message.id}
                      kind={message.kind}
                      content={message.content}
                      sources={message.sources}
                    />
                  ),
                )}

              {pending && (
                <>
                  <UserBubble text={pending.text} redactions={pending.redactions} />
                  {pending.error ? (
                    <ErrorBubble message={ERROR_TEXT[pending.error]} onRetry={() => void ask(pending.text)} />
                  ) : (
                    <LoadingBubble />
                  )}
                </>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="border-t bg-background px-4 py-3">
            <form onSubmit={onSubmit} className="mx-auto w-full max-w-3xl">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 rounded-2xl border bg-card p-2 shadow-soft focus-within:border-primary">
                <Textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={onKeyDown}
                  rows={1}
                  maxLength={1500}
                  aria-label="Escribe tu pregunta"
                  placeholder="Escribe tu pregunta sobre tu perro o gato…"
                  className="max-h-36 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={busy || !draft.trim() || session.status !== "ready"}
                  aria-label="Enviar pregunta"
                  className="shrink-0 rounded-xl"
                >
                  <SendHorizontal className="size-4" />
                </Button>
              </div>
              <p className="mt-2 flex items-start justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="mt-px size-3.5 shrink-0 text-primary" />
                Antes de enviar tu consulta ocultamos correos, teléfonos, direcciones y nombres.
              </p>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
