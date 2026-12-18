import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

type SessionState =
  | { status: "loading"; userId: null }
  | { status: "ready"; userId: string }
  | { status: "error"; userId: null };

let pending: Promise<string | null> | undefined;

// Each device gets its own private, registration-free identity.
function ensureSession(): Promise<string | null> {
  pending ??= (async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session.user.id;
    const { data: created, error } = await supabase.auth.signInAnonymously();
    if (error || !created.user) return null;
    return created.user.id;
  })().finally(() => {
    pending = undefined;
  });
  return pending;
}

export function useAnonSession(): SessionState & { retry: () => void } {
  const [state, setState] = useState<SessionState>({ status: "loading", userId: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: "loading", userId: null });
    ensureSession()
      .then((userId) => {
        if (!active) return;
        setState(userId ? { status: "ready", userId } : { status: "error", userId: null });
      })
      .catch(() => {
        if (active) setState({ status: "error", userId: null });
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
