import { MessageSquare, Plus, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface ConversationItem {
  id: string;
  title: string;
}

export function ConversationList({
  items,
  loading,
  activeId,
  onSelect,
  onNew,
  onDelete,
}: {
  items: ConversationItem[];
  loading: boolean;
  activeId: string | undefined;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <Button onClick={onNew} className="w-full justify-start gap-2">
        <Plus className="size-4" />
        Nueva conversación
      </Button>
      <p className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Tus conversaciones
      </p>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {loading && (
          <>
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </>
        )}
        {!loading && items.length === 0 && (
          <p className="px-1 text-sm text-muted-foreground">Aún no tienes conversaciones guardadas.</p>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "group grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg",
              item.id === activeId ? "bg-accent text-accent-foreground" : "hover:bg-muted",
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              className="flex min-w-0 items-center gap-2 px-2.5 py-2 text-left text-sm"
            >
              <MessageSquare className="size-4 shrink-0 text-primary" />
              <span className="truncate">{item.title}</span>
            </button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={`Borrar conversación: ${item.title}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Borrar esta conversación?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Se eliminará de forma permanente y no podrás recuperarla.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(item.id)}>Borrar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))}
      </div>
      <p className="border-t pt-3 text-xs text-muted-foreground">
        Tu historial es privado: solo se ve desde este dispositivo y no se comparte con nadie.
      </p>
    </div>
  );
}
