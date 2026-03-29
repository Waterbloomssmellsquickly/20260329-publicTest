"use client";

import { useState, useEffect } from "react";

type Task = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("todo-tasks");
    if (saved) setTasks(JSON.parse(saved));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks, mounted]);

  const addTask = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      { id: crypto.randomUUID(), text: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.completed).length;

  if (!mounted) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-start py-16 px-4">
      <div className="w-full max-w-md">
        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            ToDo
          </h1>
          <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
            {activeCount > 0 ? `残り ${activeCount} 件` : "すべて完了！"}
          </p>
        </div>

        {/* 入力フォーム */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="タスクを入力..."
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 shadow-sm outline-none focus:ring-2 focus:ring-violet-400 dark:focus:ring-violet-500 transition"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="rounded-xl bg-violet-500 hover:bg-violet-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-3 text-sm font-semibold shadow-sm transition-all active:scale-95"
          >
            追加
          </button>
        </div>

        {/* フィルター */}
        <div className="flex gap-1 mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-sm">
          {(["all", "active", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                filter === f
                  ? "bg-violet-500 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
            </button>
          ))}
        </div>

        {/* タスク一覧 */}
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
              タスクがありません
            </div>
          )}
          {filtered.map((task) => (
            <div
              key={task.id}
              className={`flex items-center gap-3 rounded-xl border bg-white dark:bg-slate-800 px-4 py-3 shadow-sm transition-all ${
                task.completed
                  ? "border-slate-100 dark:border-slate-700/50 opacity-60"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              {/* チェックボックス */}
              <button
                onClick={() => toggleTask(task.id)}
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  task.completed
                    ? "bg-violet-500 border-violet-500"
                    : "border-slate-300 dark:border-slate-600 hover:border-violet-400"
                }`}
              >
                {task.completed && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>

              {/* テキスト */}
              <span
                className={`flex-1 text-sm ${
                  task.completed
                    ? "line-through text-slate-400 dark:text-slate-500"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {task.text}
              </span>

              {/* 削除ボタン */}
              <button
                onClick={() => deleteTask(task.id)}
                className="flex-shrink-0 text-slate-300 dark:text-slate-600 hover:text-red-400 dark:hover:text-red-400 transition-colors p-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* 完了済みを一括削除 */}
        {tasks.some((t) => t.completed) && (
          <button
            onClick={() => setTasks((prev) => prev.filter((t) => !t.completed))}
            className="mt-4 w-full text-xs text-slate-400 hover:text-red-400 dark:hover:text-red-400 py-2 transition-colors"
          >
            完了済みをすべて削除
          </button>
        )}
      </div>
    </main>
  );
}
