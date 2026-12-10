export const STATUSES = ["pendente", "em_andamento", "concluida"] as const;
export const PRIORITIES = ["baixa", "media", "alta"] as const;
export const SORT_FIELDS = ["createdAt", "dueDate", "title", "priority", "status"] as const;

export type TaskStatus = (typeof STATUSES)[number];
export type TaskPriority = (typeof PRIORITIES)[number];
export type SortField = (typeof SORT_FIELDS)[number];
export type SortOrder = "asc" | "desc";

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string | null;
}

export interface TaskQuery {
  page: number;
  pageSize: number;
  q: string;
  status: TaskStatus | "";
  priority: TaskPriority | "";
  category: string;
  sortBy: SortField;
  order: SortOrder;
}

export const PAGE_SIZES = [5, 10, 20, 50];

type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

/** Validates and normalizes the body of create/update requests. */
export function validateTaskInput(body: unknown): ValidationResult<TaskInput> {
  if (typeof body !== "object" || body === null) {
    return { ok: false, errors: ["Corpo da requisição inválido."] };
  }
  const input = body as Record<string, unknown>;
  const errors: string[] = [];

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 3 || title.length > 200) {
    errors.push("O título deve ter entre 3 e 200 caracteres.");
  }

  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 2000) {
    errors.push("A descrição deve ter no máximo 2000 caracteres.");
  }

  const status = input.status ?? "pendente";
  if (!isOneOf(STATUSES, status)) errors.push("Status inválido.");

  const priority = input.priority ?? "media";
  if (!isOneOf(PRIORITIES, priority)) errors.push("Prioridade inválida.");

  const category = typeof input.category === "string" && input.category.trim() ? input.category.trim() : "Pessoal";
  if (category.length > 60) errors.push("A categoria deve ter no máximo 60 caracteres.");

  let dueDate: string | null = null;
  if (typeof input.dueDate === "string" && input.dueDate !== "") {
    if (isValidDate(input.dueDate)) {
      dueDate = input.dueDate;
    } else {
      errors.push("Data de vencimento inválida.");
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      title,
      description,
      status: status as TaskStatus,
      priority: priority as TaskPriority,
      category,
      dueDate,
    },
  };
}

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function parseTaskQuery(params: URLSearchParams): TaskQuery {
  const status = params.get("status") ?? "";
  const priority = params.get("priority") ?? "";
  const sortBy = params.get("sortBy") ?? "";
  const pageSize = Math.min(toPositiveInt(params.get("pageSize"), 10), 100);

  return {
    page: toPositiveInt(params.get("page"), 1),
    pageSize,
    q: (params.get("q") ?? "").trim().slice(0, 100),
    status: isOneOf(STATUSES, status) ? status : "",
    priority: isOneOf(PRIORITIES, priority) ? priority : "",
    category: (params.get("category") ?? "").trim().slice(0, 60),
    sortBy: isOneOf(SORT_FIELDS, sortBy) ? sortBy : "createdAt",
    order: params.get("order") === "asc" ? "asc" : "desc",
  };
}

export function parseId(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const id = Number.parseInt(value, 10);
  return Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}
