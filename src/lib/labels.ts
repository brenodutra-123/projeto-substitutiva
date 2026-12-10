import type { TaskPriority, TaskStatus } from "./task-validation";

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pendente: "Pendente",
  em_andamento: "Em andamento",
  concluida: "Concluída",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
};

export const SORT_LABELS = {
  createdAt: "Data de criação",
  dueDate: "Vencimento",
  title: "Título",
  priority: "Prioridade",
  status: "Status",
} as const;
