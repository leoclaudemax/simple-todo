"use client";

import clsx from "clsx";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Circle,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { formatDueDate } from "@/lib/tasks";
import type { Task } from "@/types/database";

type TaskCardProps = {
  task: Task;
  onDelete: (task: Task) => Promise<void>;
  onEdit: (task: Task) => void;
  onMove: (task: Task) => Promise<void>;
  onToggleDone: (task: Task) => Promise<void>;
  onToggleImportant: (task: Task) => Promise<void>;
};

export function TaskCard({
  task,
  onDelete,
  onEdit,
  onMove,
  onToggleDone,
  onToggleImportant,
}: TaskCardProps) {
  const [isCompleting, setIsCompleting] = useState(false);
  const isDone = task.status === "done";
  const dueDate = formatDueDate(task.due_date);
  const MoveIcon = task.status === "later" ? CalendarDays : CalendarClock;

  const handleToggleDone = async () => {
    if (isDone) {
      await onToggleDone(task);
      return;
    }

    setIsCompleting(true);
    window.setTimeout(() => {
      onToggleDone(task).finally(() => setIsCompleting(false));
    }, 170);
  };

  return (
    <article
      className={clsx(
        "rounded-lg border border-slate-200/75 bg-white/[0.88] p-3 shadow-sm transition dark:border-white/10 dark:bg-white/[0.07] sm:p-4",
        isDone && "opacity-70",
        isCompleting && "animate-task-complete",
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleToggleDone}
          className={clsx(
            "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition",
            isDone
              ? "border-primary-500 bg-primary-600 text-white"
              : "border-slate-200 bg-white text-slate-400 hover:border-primary-300 hover:text-primary-700 dark:border-white/10 dark:bg-slate-950/40 dark:hover:text-primary-200",
          )}
          aria-label={isDone ? "Marquer comme non terminée" : "Marquer comme terminée"}
          title={isDone ? "Non terminée" : "Terminée"}
        >
          {isDone ? (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Circle className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onEdit(task)}
          className="min-w-0 flex-1 text-left"
        >
          <h3
            className={clsx(
              "break-words text-base font-semibold leading-6 text-slate-950 dark:text-white",
              isDone && "text-slate-400 line-through decoration-primary-500/70",
            )}
          >
            {task.title}
          </h3>
          {task.notes || dueDate ? (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              {dueDate ? (
                <span className="rounded-full bg-primary-50 px-2 py-1 text-xs font-medium text-primary-800 dark:bg-primary-500/10 dark:text-primary-100">
                  {dueDate}
                </span>
              ) : null}
              {task.notes ? <span className="line-clamp-1">{task.notes}</span> : null}
            </div>
          ) : null}
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleImportant(task)}
            className={clsx(
              "grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/10",
              task.important && "text-primary-600 dark:text-primary-200",
            )}
            aria-label={task.important ? "Retirer l'importance" : "Marquer comme importante"}
            title={task.important ? "Important" : "Marquer important"}
          >
            <Star
              className={clsx("h-5 w-5", task.important && "fill-current")}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onMove(task)}
            className="hidden h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-primary-700 dark:hover:bg-white/10 dark:hover:text-primary-200 sm:grid"
            aria-label={task.status === "later" ? "Déplacer aujourd'hui" : "Déplacer plus tard"}
            title={task.status === "later" ? "Aujourd'hui" : "Plus tard"}
          >
            <MoveIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            className="hidden h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-primary-700 dark:hover:bg-white/10 dark:hover:text-primary-200 sm:grid"
            aria-label="Modifier la tâche"
            title="Modifier"
          >
            <Pencil className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            className="hidden h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-200 sm:grid"
            aria-label="Supprimer la tâche"
            title="Supprimer"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:hidden">
        <button
          type="button"
          onClick={() => onMove(task)}
          className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200"
        >
          <MoveIcon className="h-4 w-4" aria-hidden="true" />
          {task.status === "later" ? "Aujourd'hui" : "Plus tard"}
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Éditer
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-rose-50 px-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Effacer
        </button>
      </div>
    </article>
  );
}
