import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { tasks, type Task } from "@/db/schema";
import type { TaskInput, TaskQuery } from "./task-validation";

export interface TaskPage {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function buildFilters(query: TaskQuery): SQL | undefined {
  const conditions: SQL[] = [];

  if (query.q) {
    const pattern = `%${escapeLike(query.q)}%`;
    const search = or(ilike(tasks.title, pattern), ilike(tasks.description, pattern));
    if (search) conditions.push(search);
  }
  if (query.status) conditions.push(eq(tasks.status, query.status));
  if (query.priority) conditions.push(eq(tasks.priority, query.priority));
  if (query.category) conditions.push(eq(tasks.category, query.category));

  return conditions.length > 0 ? and(...conditions) : undefined;
}

function buildOrderBy(query: TaskQuery): SQL[] {
  const direction = query.order === "asc" ? asc : desc;
  const tieBreaker = desc(tasks.id);

  switch (query.sortBy) {
    case "title":
      return [direction(tasks.title), tieBreaker];
    case "status":
      return [
        direction(sql`case ${tasks.status} when 'pendente' then 1 when 'em_andamento' then 2 else 3 end`),
        tieBreaker,
      ];
    case "priority":
      return [
        direction(sql`case ${tasks.priority} when 'baixa' then 1 when 'media' then 2 else 3 end`),
        tieBreaker,
      ];
    case "dueDate":
      return [
        query.order === "asc" ? sql`${tasks.dueDate} asc nulls last` : sql`${tasks.dueDate} desc nulls last`,
        tieBreaker,
      ];
    default:
      return [direction(tasks.createdAt), tieBreaker];
  }
}

export async function listTasks(query: TaskQuery): Promise<TaskPage> {
  const where = buildFilters(query);

  const [{ total }] = await db.select({ total: count() }).from(tasks).where(where);
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, totalPages);

  const items = await db
    .select()
    .from(tasks)
    .where(where)
    .orderBy(...buildOrderBy(query))
    .limit(query.pageSize)
    .offset((page - 1) * query.pageSize);

  return { items, total, page, pageSize: query.pageSize, totalPages };
}

export async function listCategories(): Promise<string[]> {
  const rows = await db.selectDistinct({ category: tasks.category }).from(tasks).orderBy(asc(tasks.category));
  return rows.map((row) => row.category);
}

export async function getTask(id: number): Promise<Task | undefined> {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  return task;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const [created] = await db.insert(tasks).values(input).returning();
  return created;
}

export async function updateTask(id: number, input: TaskInput): Promise<Task | undefined> {
  const [updated] = await db
    .update(tasks)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(tasks.id, id))
    .returning();
  return updated;
}

export async function deleteTask(id: number): Promise<boolean> {
  const deleted = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
  return deleted.length > 0;
}
