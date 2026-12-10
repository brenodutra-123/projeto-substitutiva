"use client";

import { useState, type FormEvent } from "react";
import type { TaskDto } from "@/lib/types";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/lib/labels";
import { PRIORITIES, STATUSES } from "@/lib/task-validation";

interface TaskFormProps {
  task: TaskDto | null;
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export function TaskForm({ task, categories, onClose, onSaved }: Readonly<TaskFormProps>) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState(task?.status ?? "pendente");
  const [priority, setPriority] = useState(task?.priority ?? "media");
  const [category, setCategory] = useState(task?.category ?? "Pessoal");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors([]);
    try {
      const response = await fetch(task ? `/api/tasks/${task.id}` : "/api/tasks", {
        method: task ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, status, priority, category, dueDate }),
      });
      if (response.ok) {
        onSaved();
        return;
      }
      const data = (await response.json()) as { errors?: string[] };
      setErrors(data.errors ?? ["Não foi possível salvar a tarefa."]);
    } catch {
      setErrors(["Falha de conexão com o servidor."]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-slate-900/50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
        aria-label={task ? "Editar tarefa" : "Nova tarefa"}
      >
        <h2 className="text-xl font-semibold">{task ? "Editar tarefa" : "Nova tarefa"}</h2>

        {errors.length > 0 && (
          <ul className="list-disc rounded-lg bg-red-50 py-2 pl-8 pr-3 text-sm text-red-700" role="alert">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}

        <label className="block text-sm font-medium">
          Título *
          <input className={`${fieldClass} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
        </label>

        <label className="block text-sm font-medium">
          Descrição
          <textarea className={`${fieldClass} mt-1`} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Status
            <select className={`${fieldClass} mt-1`} value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Prioridade
            <select className={`${fieldClass} mt-1`} value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Categoria
            <input className={`${fieldClass} mt-1`} list="category-options" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={60} />
            <datalist id="category-options">
              {["Pessoal", "Acadêmica", "Profissional", ...categories.filter((c) => !["Pessoal", "Acadêmica", "Profissional"].includes(c))].map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
          </label>
          <label className="block text-sm font-medium">
            Vencimento
            <input type="date" className={`${fieldClass} mt-1`} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}
