"use client";

import clsx from "clsx";
import type { TodoView } from "@/lib/tasks";
import { views } from "@/lib/tasks";

type ViewTabsProps = {
  activeView: TodoView;
  counts: Record<TodoView, number>;
  onChange: (view: TodoView) => void;
};

export function ViewTabs({ activeView, counts, onChange }: ViewTabsProps) {
  return (
    <nav
      aria-label="Vues des tâches"
      className="grid grid-cols-4 gap-1 rounded-lg border border-slate-200/70 bg-white/80 p-1 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.08]"
    >
      {views.map((view) => {
        const isActive = activeView === view.key;
        return (
          <button
            type="button"
            key={view.key}
            onClick={() => onChange(view.key)}
            className={clsx(
              "flex min-h-12 flex-col items-center justify-center rounded-md px-1 text-center text-xs font-semibold transition sm:min-h-11 sm:flex-row sm:gap-2 sm:text-sm",
              isActive
                ? "bg-primary-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
            )}
          >
            <span className="max-w-full truncate">{view.label}</span>
            <span
              className={clsx(
                "mt-0.5 rounded-full px-1.5 py-0.5 text-[10px] leading-none sm:mt-0",
                isActive ? "bg-white/[0.18] text-white" : "bg-slate-100 text-slate-500 dark:bg-white/10",
              )}
            >
              {counts[view.key]}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
