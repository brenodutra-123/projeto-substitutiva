"use client";

import { useCallback, useEffect, useState } from "react";
import { PRIORITY_LABELS, SORT_LABELS, STATUS_LABELS } from "@/lib/labels";
import { PAGE_SIZES, PRIORITIES, SORT_FIELDS, STATUSES, type TaskPriority, type TaskStatus } from "@/lib/task-validation";
import type { TaskDto, TaskPageDto } from "@/lib/types";
import { TaskForm } from "./task-form";

const STATUS_STYLES: Record<TaskStatus, string> = {
  pendente: "bg-amber-100 text-amber-800",
  em_andamento: "bg-sky-100 text-sky-800",
  concluida: "bg-emerald-100 text-emerald-800",
};

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  baixa: "bg-slate-100 text-slate-700",
  media: "bg-orange-100 text-orange-800",
  alta: "bg-red-100 text-red-800",
};

const inputClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function isOverdue(task: TaskDto): boolean {
  if (!task.dueDate || task.status === "concluida") return false;
  return task.dueDate < new Date().toISOString().slice(0, 10);
}

export function TaskManager() {
  const [data, setData] = useState<TaskPageDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<TaskDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  // Debounce the free-text search.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sortBy, order });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (category) params.set("category", category);
    try {
      const response = await fetch(`/api/tasks?${params.toString()}`);
      if (!response.ok) throw new Error("request failed");
      const result = (await response.json()) as TaskPageDto;
      setData(result);
      setError("");
      if (result.page !== page) setPage(result.page);
    } catch {
      setError("Não foi possível carregar as tarefas.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, q, status, priority, category, sortBy, order]);

  useEffect(() => {
    void load();
  }, [load]);

  function changeFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setQ("");
    setStatus("");
    setPriority("");
    setCategory("");
    setPage(1);
  }

  async function toggleDone(task: TaskDto) {
    const nextStatus = task.status === "concluida" ? "pendente" : "concluida";
    await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, status: nextStatus }),
    });
    await load();
  }

  async function remove(task: TaskDto) {
    if (!window.confirm(`Excluir a tarefa "${task.title}"?`)) return;
    const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    if (!response.ok && response.status !== 404) {
      setError("Não foi possível excluir a tarefa.");
      return;
    }
    await load();
  }

  function openForm(task: TaskDto | null) {
    setEditing(task);
    setFormOpen(true);
  }

  const hasFilters = Boolean(q || status || priority || category);
  const items = data?.items ?? [];
  const from = data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? from + items.length - (items.length > 0 ? 1 : 0) : 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gerenciador de Tarefas</h1>
          <p className="text-sm text-slate-600">Organize suas tarefas pessoais, acadêmicas e profissionais.</p>
        </div>
        <button onClick={() => openForm(null)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700">
          + Nova tarefa
        </button>
      </header>

      <section className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4" aria-label="Filtros">
        <input className={`${inputClass} lg:col-span-2`} placeholder="Buscar por título ou descrição..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar" />
        <select className={inputClass} value={status} onChange={(e) => changeFilter(setStatus, e.target.value)} aria-label="Filtrar por status">
          <option value="">Todos os status</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>{STATUS_LABELS[value]}</option>
          ))}
        </select>
        <select className={inputClass} value={priority} onChange={(e) => changeFilter(setPriority, e.target.value)} aria-label="Filtrar por prioridade">
          <option value="">Todas as prioridades</option>
          {PRIORITIES.map((value) => (
            <option key={value} value={value}>{PRIORITY_LABELS[value]}</option>
          ))}
        </select>
        <select className={inputClass} value={category} onChange={(e) => changeFilter(setCategory, e.target.value)} aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          {(data?.categories ?? []).map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <select className={inputClass} value={sortBy} onChange={(e) => changeFilter(setSortBy, e.target.value)} aria-label="Ordenar por">
          {SORT_FIELDS.map((value) => (
            <option key={value} value={value}>Ordenar: {SORT_LABELS[value]}</option>
          ))}
        </select>
        <select className={inputClass} value={order} onChange={(e) => changeFilter(setOrder, e.target.value)} aria-label="Direção">
          <option value="asc">Crescente ↑</option>
          <option value="desc">Decrescente ↓</option>
        </select>
        <button onClick={clearFilters} disabled={!hasFilters} className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50">
          Limpar filtros
        </button>
      </section>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm" aria-busy={loading}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-10 px-4 py-3"><span className="sr-only">Concluir</span></th>
                <th className="px-4 py-3">Tarefa</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Prioridade</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Vencimento</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-slate-100 ${loading ? "opacity-60" : ""}`}>
              {items.map((task) => {
                const taskStatus = task.status as TaskStatus;
                const taskPriority = task.priority as TaskPriority;
                return (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={taskStatus === "concluida"} onChange={() => void toggleDone(task)} aria-label={`Concluir ${task.title}`} className="h-4 w-4 accent-indigo-600" />
                    </td>
                    <td className="px-4 py-3">
                      <p className={`font-medium ${taskStatus === "concluida" ? "text-slate-400 line-through" : ""}`}>{task.title}</p>
                      {task.description && <p className="line-clamp-1 text-xs text-slate-500">{task.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{task.category}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[taskPriority]}`}>{PRIORITY_LABELS[taskPriority]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[taskStatus]}`}>{STATUS_LABELS[taskStatus]}</span>
                    </td>
                    <td className={`px-4 py-3 ${isOverdue(task) ? "font-medium text-red-600" : "text-slate-600"}`}>
                      {formatDate(task.dueDate)}
                      {isOverdue(task) && " (atrasada)"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => openForm(task)} className="mr-2 text-indigo-600 hover:underline">Editar</button>
                      <button onClick={() => void remove(task)} className="text-red-600 hover:underline">Excluir</button>
                    </td>
                  </tr>
                );
              })}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    {hasFilters ? "Nenhuma tarefa encontrada com os filtros aplicados." : "Nenhuma tarefa cadastrada. Clique em “Nova tarefa”."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
          <span>
            {data ? `Mostrando ${from}–${to} de ${data.total}` : "Carregando..."}
          </span>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1">
              Por página
              <select className={inputClass} value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!data || data.page <= 1} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">
              ← Anterior
            </button>
            <span>Página {data?.page ?? 1} de {data?.totalPages ?? 1}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={!data || data.page >= data.totalPages} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-50">
              Próxima →
            </button>
          </div>
        </footer>
      </section>

      {formOpen && (
        <TaskForm
          task={editing}
          categories={data?.categories ?? []}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            void load();
          }}
        />
      )}
    </div>
  );
}
