import { deleteTask, getTask, updateTask } from "@/lib/task-service";
import { parseId, validateTaskInput } from "@/lib/task-validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

const NOT_FOUND = { errors: ["Tarefa não encontrada."] };
const INVALID_ID = { errors: ["Identificador inválido."] };

export async function GET(_request: Request, context: RouteContext) {
  const id = parseId((await context.params).id);
  if (id === null) return Response.json(INVALID_ID, { status: 400 });

  const task = await getTask(id);
  if (!task) return Response.json(NOT_FOUND, { status: 404 });
  return Response.json(task);
}

export async function PUT(request: Request, context: RouteContext) {
  const id = parseId((await context.params).id);
  if (id === null) return Response.json(INVALID_ID, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ errors: ["JSON inválido."] }, { status: 400 });
  }

  const validation = validateTaskInput(body);
  if (!validation.ok) {
    return Response.json({ errors: validation.errors }, { status: 422 });
  }

  const updated = await updateTask(id, validation.data);
  if (!updated) return Response.json(NOT_FOUND, { status: 404 });
  return Response.json(updated);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const id = parseId((await context.params).id);
  if (id === null) return Response.json(INVALID_ID, { status: 400 });

  const removed = await deleteTask(id);
  if (!removed) return Response.json(NOT_FOUND, { status: 404 });
  return new Response(null, { status: 204 });
}
