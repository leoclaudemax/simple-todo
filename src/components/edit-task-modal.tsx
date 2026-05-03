"use client";

import clsx from "clsx";
import { CalendarClock, CalendarDays, CheckCircle2, Star, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Task, TaskStatus, TaskUpdate } from "@/types/database";

type EditTaskModalProps = {
  task: Task | null;
  onClose: () => void;
  onDelete: (task: Task) => Promise<void>;
  onSave: (task: Task, updates: TaskUpdate) => Promise<void>;
};

const statusOptions: Array<{
  value: TaskStatus;
  label: string;
  icon: typeof CalendarDays;
}> = [
  { value: "today", label: "Aujourd'hui", icon: CalendarDays },
  { value: "later", label: "Plus tard", icon: CalendarClock },
  { value: "done", label: "Terminé", icon: CheckCircle2 },
];

export function EditTaskModal({ task, onClose, onDelete, onSave }: EditTaskModalProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<TaskStatus>("today");
  const [important, setImportant] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!task) {
      return;
    }

    setTitle(task.title);
    setNotes(task.notes || "");
    setStatus(task.status);
    setImportant(task.important);
    setDueDate(task.due_date || "");
  }, [task]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (task) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, task]);

  if (!task) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      return;
    }

    setIsSaving(true);
    await onSave(task, {
      title: cleanTitle,
      notes: notes.trim() || null,
      status,
      important,
      due_date: dueDate || null,
    });
    setIsSaving(false);
    onClose();
  };

  const handleDelete = async () => {
    setIsSaving(true);
    await onDelete(task);
    setIsSaving(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-slate-950/35 p-3 backdrop-blur-sm dark:bg-black/55 sm:items-center sm:justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-task-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section className="w-full rounded-lg border border-white/70 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-slate-950 sm:max-w-xl sm:p-5">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="edit-task-title" className="text-xl font-semibold text-slate-950 dark:text-white">
            Modifier la tâche
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Fermer"
            title="Fermer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Titre
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base font-medium text-slate-950 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              autoFocus
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Notes
            </span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-slate-950 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
            />
          </label>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Vue</p>
            <div className="grid grid-cols-3 gap-2">
              {statusOptions.map((option) => {
                const Icon = option.icon;
                const isActive = status === option.value;
                return (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => setStatus(option.value)}
                    className={clsx(
                      "flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold transition",
                      isActive
                        ? "bg-primary-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/[0.14]",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Date
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base text-slate-950 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
            </label>

            <label className="flex min-h-12 items-center gap-3 self-end rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              <input
                type="checkbox"
                checked={important}
                onChange={(event) => setImportant(event.target.checked)}
                className="h-4 w-4 accent-primary-600"
              />
              <Star
                className={clsx("h-4 w-4 text-primary-600", important && "fill-current")}
                aria-hidden="true"
              />
              Important
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSaving}
              className="grid h-11 w-11 place-items-center rounded-lg bg-rose-50 text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-rose-500/10 dark:text-rose-200"
              aria-label="Supprimer la tâche"
              title="Supprimer"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex flex-1 justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/[0.14]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSaving || !title.trim()}
                className="h-11 rounded-lg bg-primary-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
