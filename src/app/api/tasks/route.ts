import { createTask, listCategories, listTasks } from "@/lib/task-service";
import { parseTaskQuery, validateTaskInput } from "@/lib/task-validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const query = parseTaskQuery(new URL(request.url).searchParams);
    const [result, categories] = await Promise.all([listTasks(query), listCategories()]);
    return Response.json({ ...result, categories });
  } catch {
    return Response.json({ errors: ["Erro ao consultar tarefas."] }, { status: 500 });
  }
}

export async function POST(request: Request) {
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

  try {
    const created = await createTask(validation.data);
    return Response.json(created, { status: 201 });
  } catch {
    return Response.json({ errors: ["Erro ao criar tarefa."] }, { status: 500 });
  }
}
