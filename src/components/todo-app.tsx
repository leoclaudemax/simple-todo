"use client";

import type { Session } from "@supabase/supabase-js";
import { AlertCircle, LogOut, RefreshCw, Sparkles, Wifi } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EditTaskModal } from "@/components/edit-task-modal";
import { TaskComposer } from "@/components/task-composer";
import { TaskList } from "@/components/task-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { ViewTabs } from "@/components/view-tabs";
import { parseQuickTask, taskCounts, type TodoView, visibleTasks } from "@/lib/tasks";
import { supabase } from "@/lib/supabase";
import type { Task, TaskUpdate } from "@/types/database";

type TodoAppProps = {
  session: Session;
};

export function TodoApp({ session }: TodoAppProps) {
  const [activeView, setActiveView] = useState<TodoView>("today");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const counts = useMemo(() => taskCounts(tasks), [tasks]);
  const currentTasks = useMemo(() => visibleTasks(tasks, activeView), [activeView, tasks]);

  useEffect(() => {
    const userId = session.user.id;

    const loadTasks = async () => {
      setIsLoading(true);
      const { data, error: loadError } = await supabase
        .from("tasks")
        .select("*")
        .order("updated_at", { ascending: false });

      if (loadError) {
        setError(loadError.message);
      } else {
        setTasks(data || []);
        setLastSync(new Date());
      }

      setIsLoading(false);
    };

    loadTasks();

    const channel = supabase
      .channel(`tasks-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setLastSync(new Date());

          if (payload.eventType === "DELETE") {
            const deletedTask = payload.old as Pick<Task, "id">;
            setTasks((current) => current.filter((task) => task.id !== deletedTask.id));
            return;
          }

          const nextTask = payload.new as Task;
          setTasks((current) => upsertTask(current, nextTask));
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setLastSync(new Date());
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session.user.id]);

  const refreshTasks = async () => {
    setIsRefreshing(true);
    const { data, error: refreshError } = await supabase
      .from("tasks")
      .select("*")
      .order("updated_at", { ascending: false });

    if (refreshError) {
      setError(refreshError.message);
    } else {
      setTasks(data || []);
      setLastSync(new Date());
      setError(null);
    }

    setIsRefreshing(false);
  };

  const createTask = async (input: string, view: TodoView) => {
    const parsed = parseQuickTask(input, view);
    const { data, error: insertError } = await supabase
      .from("tasks")
      .insert({
        ...parsed,
        user_id: session.user.id,
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setTasks((current) => upsertTask(current, data));
    setLastSync(new Date());
    setError(null);
  };

  const updateTask = async (task: Task, updates: TaskUpdate) => {
    const updated_at = new Date().toISOString();
    const optimisticTask = { ...task, ...updates, updated_at } as Task;
    setTasks((current) => upsertTask(current, optimisticTask));

    const { data, error: updateError } = await supabase
      .from("tasks")
      .update({ ...updates, updated_at })
      .eq("id", task.id)
      .select()
      .single();

    if (updateError) {
      setError(updateError.message);
      setTasks((current) => upsertTask(current, task));
      return;
    }

    setTasks((current) => upsertTask(current, data));
    setLastSync(new Date());
    setError(null);
  };

  const deleteTask = async (task: Task) => {
    setTasks((current) => current.filter((item) => item.id !== task.id));
    const { error: deleteError } = await supabase.from("tasks").delete().eq("id", task.id);

    if (deleteError) {
      setError(deleteError.message);
      setTasks((current) => upsertTask(current, task));
      return;
    }

    setLastSync(new Date());
    setError(null);
  };

  const toggleDone = async (task: Task) => {
    await updateTask(task, {
      status: task.status === "done" ? "today" : "done",
    });
  };

  const toggleImportant = async (task: Task) => {
    await updateTask(task, {
      important: !task.important,
    });
  };

  const moveTask = async (task: Task) => {
    const nextStatus = task.status === "later" ? "today" : "later";
    await updateTask(task, {
      status: nextStatus,
      due_date: nextStatus === "today" ? null : task.due_date,
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const syncLabel = lastSync
    ? lastSync.toLocaleTimeString("fr-CH", { hour: "2-digit", minute: "2-digit" })
    : "en cours";

  return (
    <main className="min-h-screen px-4 pb-8 pt-4 text-slate-950 dark:text-white sm:px-8 sm:pt-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary-600 text-white shadow-soft">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-3xl font-semibold tracking-normal sm:text-4xl">
                  Simple Todo
                </h1>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {session.user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 dark:bg-white/10">
                <Wifi className="h-3.5 w-3.5 text-primary-600 dark:text-primary-200" aria-hidden="true" />
                Sync {syncLabel}
              </span>
              <span className="rounded-full bg-white/70 px-3 py-1.5 dark:bg-white/10">
                {tasks.length} {tasks.length > 1 ? "tâches" : "tâche"}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={refreshTasks}
              className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm backdrop-blur transition hover:border-primary-300 hover:text-primary-700 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:text-primary-200"
              aria-label="Actualiser"
              title="Actualiser"
              disabled={isRefreshing}
            >
              <RefreshCw className={isRefreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={signOut}
              className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm backdrop-blur transition hover:border-primary-300 hover:text-primary-700 dark:border-white/10 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:text-primary-200"
              aria-label="Se déconnecter"
              title="Déconnexion"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <section className="sticky top-3 z-20 space-y-3 rounded-lg bg-[#f7faf8]/85 py-2 backdrop-blur dark:bg-[#08110f]/85">
          <TaskComposer activeView={activeView} disabled={isLoading} onCreate={createTask} />
          <ViewTabs activeView={activeView} counts={counts} onChange={setActiveView} />
        </section>

        {error ? (
          <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <TaskList
          isLoading={isLoading}
          tasks={currentTasks}
          view={activeView}
          onDelete={deleteTask}
          onEdit={setEditingTask}
          onMove={moveTask}
          onToggleDone={toggleDone}
          onToggleImportant={toggleImportant}
        />
      </div>

      <EditTaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onDelete={deleteTask}
        onSave={updateTask}
      />
    </main>
  );
}

function upsertTask(tasks: Task[], task: Task) {
  const exists = tasks.some((item) => item.id === task.id);
  if (!exists) {
    return [task, ...tasks];
  }

  return tasks.map((item) => (item.id === task.id ? task : item));
}
