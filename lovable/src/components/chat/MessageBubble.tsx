import { AlertTriangle, ExternalLink, ShieldCheck, Stethoscope } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { PawMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { VET_URL } from "@/lib/chat-shared";
import type { ReplyKind, SourceRef } from "@/lib/grounding";

export function UserBubble({ text, redactions }: { text: string; redactions: number }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground whitespace-pre-wrap sm:max-w-[75%]">
        {text}
      </div>
      {redactions > 0 && (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0 text-primary" />
          {redactions === 1 ? "Ocultamos 1 dato personal" : `Ocultamos ${redactions} datos personales`} antes
          de enviar
        </p>
      )}
    </div>
  );
}

function AssistantShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
      <PawMark className="mt-1 size-8 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function AssistantBubble({
  kind,
  content,
  sources,
}: {
  kind: ReplyKind;
  content: string;
  sources: SourceRef[];
}) {
  if (kind === "insufficient") {
    return (
      <AssistantShell>
        <div
          role="status"
          className="rounded-2xl rounded-tl-md border border-warning-foreground/20 bg-warning px-4 py-3 text-sm text-warning-foreground"
        >
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4 shrink-0" />
            No tengo información suficiente
          </p>
          <p className="mt-1.5">{content}</p>
        </div>
      </AssistantShell>
    );
  }

  if (kind === "vet") {
    return (
      <AssistantShell>
        <div className="rounded-2xl rounded-tl-md border bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          <p className="flex items-center gap-2 font-semibold">
            <Stethoscope className="size-4 shrink-0" />
            Esto es para un veterinario
          </p>
          <div className="md mt-1.5">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
          <Button asChild size="sm" className="mt-3">
            <a href={VET_URL} target="_blank" rel="noopener noreferrer">
              Contactar a un veterinario
            </a>
          </Button>
        </div>
      </AssistantShell>
    );
  }

  return (
    <AssistantShell>
      <div className="rounded-2xl rounded-tl-md border bg-card px-4 py-3 text-sm shadow-soft">
        <div className="md leading-relaxed">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
        <div className="mt-4 border-t pt-3">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Fuentes</p>
          <ul className="mt-2 space-y-1.5">
            {sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="font-medium text-foreground group-hover:underline">{source.title}</span>
                    <span className="block text-xs text-muted-foreground">{source.publisher}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AssistantShell>
  );
}

export function LoadingBubble() {
  return (
    <AssistantShell>
      <div
        role="status"
        className="inline-flex items-center gap-3 rounded-2xl rounded-tl-md border bg-card px-4 py-3 text-sm text-muted-foreground"
      >
        <span className="flex gap-1" aria-hidden="true">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-2 animate-bounce rounded-full bg-primary"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
        Buscando en fuentes confiables…
      </div>
    </AssistantShell>
  );
}

export function ErrorBubble({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <AssistantShell>
      <div
        role="alert"
        className="rounded-2xl rounded-tl-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
      >
        <p className="flex items-center gap-2 font-semibold text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          No se pudo responder
        </p>
        <p className="mt-1.5 text-foreground">{message}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    </AssistantShell>
  );
}
