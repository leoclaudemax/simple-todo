"use client";

import type { Session } from "@supabase/supabase-js";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { TodoApp } from "@/components/todo-app";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export function TodoShell() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }
      setSession(data.session);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured) {
    return <MissingSupabaseConfig />;
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-transparent px-5 text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-3 rounded-lg border border-white/70 bg-white/80 px-5 py-4 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/[0.08]">
          <Loader2 className="h-5 w-5 animate-spin text-primary-600" aria-hidden="true" />
          <span className="text-sm font-medium">Chargement de Simple Todo</span>
        </div>
      </main>
    );
  }

  if (!session) {
    return <AuthPanel />;
  }

  return <TodoApp session={session} />;
}

function MissingSupabaseConfig() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-slate-950 dark:text-white">
      <section className="w-full max-w-lg rounded-lg border border-white/70 bg-white/80 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/[0.08]">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium text-primary-700 dark:text-primary-200">
              Configuration requise
            </p>
            <h1 className="text-2xl font-semibold">Simple Todo</h1>
          </div>
        </div>
        <p className="leading-7 text-slate-600 dark:text-slate-300">
          Ajoute tes variables Supabase dans un fichier{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-white/10">
            .env.local
          </code>{" "}
          puis relance le serveur.
        </p>
        <div className="mt-5 space-y-2 rounded-lg bg-slate-950 p-4 text-sm text-slate-100">
          <p>NEXT_PUBLIC_SUPABASE_URL=...</p>
          <p>NEXT_PUBLIC_SUPABASE_ANON_KEY=...</p>
        </div>
      </section>
    </main>
  );
}
