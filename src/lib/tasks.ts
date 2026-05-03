import type { Task, TaskStatus } from "@/types/database";

export type TodoView = TaskStatus | "important";

export const views: Array<{ key: TodoView; label: string }> = [
  { key: "today", label: "Aujourd'hui" },
  { key: "later", label: "Plus tard" },
  { key: "important", label: "Important" },
  { key: "done", label: "Terminé" },
];

function localISODate(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function tomorrowISODate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return localISODate(tomorrow);
}

export function parseQuickTask(input: string, activeView: TodoView) {
  const rawTitle = input.trim();
  const hasTomorrow = /\bdemain\b/i.test(rawTitle);
  const hasImportant = /\bimportant(?:e|es|s)?\b/i.test(rawTitle);
  const status: TaskStatus = hasTomorrow
    ? "later"
    : activeView === "later"
      ? "later"
      : "today";

  const cleanedTitle = rawTitle
    .replace(/\bdemain\b/gi, "")
    .replace(/\bimportant(?:e|es|s)?\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/^[,.;:!?-]+|[,.;:!?-]+$/g, "")
    .trim();

  return {
    title: cleanedTitle || rawTitle,
    status,
    important: activeView === "important" || hasImportant,
    due_date: hasTomorrow ? tomorrowISODate() : null,
  };
}

export function visibleTasks(tasks: Task[], view: TodoView) {
  const filtered = tasks.filter((task) => {
    if (view === "important") {
      return task.important && task.status !== "done";
    }

    return task.status === view;
  });

  return filtered.sort((a, b) => {
    const importantDelta = Number(b.important) - Number(a.important);
    if (importantDelta !== 0 && view !== "done") {
      return importantDelta;
    }

    const aDate = new Date(a.updated_at || a.created_at).getTime();
    const bDate = new Date(b.updated_at || b.created_at).getTime();
    return bDate - aDate;
  });
}

export function taskCounts(tasks: Task[]) {
  return {
    today: tasks.filter((task) => task.status === "today").length,
    later: tasks.filter((task) => task.status === "later").length,
    important: tasks.filter((task) => task.important && task.status !== "done").length,
    done: tasks.filter((task) => task.status === "done").length,
  };
}

export function formatDueDate(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("fr-CH", {
    day: "numeric",
    month: "short",
  }).format(date);
}
