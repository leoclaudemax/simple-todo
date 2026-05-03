"use client";

import { Mail, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthPanel() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Entre une adresse email pour recevoir ton lien de connexion.");
      return;
    }

    setIsSending(true);
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    setIsSending(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    setMessage("Lien envoyé. Ouvre ton email pour te connecter à Simple Todo.");
  };

  return (
    <main className="min-h-screen px-5 py-6 text-slate-950 dark:text-white sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-md flex-col justify-between gap-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary-600 text-white shadow-soft">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-primary-700 dark:text-primary-200">Simple Todo</p>
              <h1 className="text-2xl font-semibold tracking-normal">Tes tâches, partout.</h1>
            </div>
          </div>
          <ThemeToggle />
        </header>

        <section className="rounded-lg border border-white/70 bg-white/[0.78] p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/[0.08] sm:p-6">
          <div className="mb-7">
            <p className="mb-2 text-sm font-medium text-primary-700 dark:text-primary-200">
              Connexion par email
            </p>
            <h2 className="text-3xl font-semibold tracking-normal sm:text-4xl">
              Reviens à l’essentiel.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
              Une liste claire, synchronisée avec Supabase, prête pour mobile et ordinateur.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Email
              </span>
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition focus-within:border-primary-400 focus-within:ring-4 focus-within:ring-primary-500/10 dark:border-white/10 dark:bg-slate-950/70">
                <Mail className="h-5 w-5 text-slate-400" aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="toi@exemple.com"
                  autoComplete="email"
                  className="min-w-0 flex-1 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={isSending}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-primary-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSending ? "Envoi..." : "Recevoir le lien"}
            </button>
          </form>

          {message ? (
            <p className="mt-4 rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-800 dark:bg-primary-500/10 dark:text-primary-100">
              {message}
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">
              {error}
            </p>
          ) : null}
        </section>

        <p className="pb-3 text-center text-xs text-slate-500 dark:text-slate-400">
          Simple Todo est installable comme app depuis ton navigateur mobile.
        </p>
      </div>
    </main>
  );
}
