"use client";

import { Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import type { TodoView } from "@/lib/tasks";

type TaskComposerProps = {
  activeView: TodoView;
  disabled?: boolean;
  onCreate: (title: string, activeView: TodoView) => Promise<void>;
};

export function TaskComposer({ activeView, disabled, onCreate }: TaskComposerProps) {
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) {
      return;
    }

    setIsSubmitting(true);
    await onCreate(nextTitle, activeView);
    setTitle("");
    setIsSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white/90 p-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-950/70"
    >
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Ajouter une tâche…"
        className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base font-medium text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
        disabled={disabled || isSubmitting}
      />
      <button
        type="submit"
        disabled={disabled || isSubmitting || !title.trim()}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-45"
        aria-label="Ajouter la tâche"
        title="Ajouter"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
      </button>
    </form>
  );
}
