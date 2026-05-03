"use client";

import { Inbox } from "lucide-react";
import { TaskCard } from "@/components/task-card";
import type { TodoView } from "@/lib/tasks";
import type { Task } from "@/types/database";

type TaskListProps = {
  isLoading: boolean;
  tasks: Task[];
  view: TodoView;
  onDelete: (task: Task) => Promise<void>;
  onEdit: (task: Task) => void;
  onMove: (task: Task) => Promise<void>;
  onToggleDone: (task: Task) => Promise<void>;
  onToggleImportant: (task: Task) => Promise<void>;
};

const emptyCopy: Record<TodoView, string> = {
  today: "Rien pour aujourd'hui.",
  later: "Rien de prévu plus tard.",
  important: "Aucune tâche importante.",
  done: "Aucune tâche terminée.",
};

export function TaskList({
  isLoading,
  tasks,
  view,
  onDelete,
  onEdit,
  onMove,
  onToggleDone,
  onToggleImportant,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-24 animate-pulse rounded-lg border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/[0.06]"
          />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <section className="grid min-h-56 place-items-center rounded-lg border border-dashed border-slate-300 bg-white/[0.45] px-6 py-10 text-center dark:border-white/10 dark:bg-white/[0.04]">
        <div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-100">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-100">
            {emptyCopy[view]}
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onDelete={onDelete}
          onEdit={onEdit}
          onMove={onMove}
          onToggleDone={onToggleDone}
          onToggleImportant={onToggleImportant}
        />
      ))}
    </div>
  );
}
