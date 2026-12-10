# Gerenciador de Tarefas (To-Do List)

Aplicação web para organizar e acompanhar tarefas pessoais, acadêmicas e profissionais.
Stack: **Next.js (App Router)**, **PostgreSQL**, **Drizzle ORM**, **Tailwind CSS**.

## Requisitos obrigatórios

| Código | Requisito | Onde está |
|--------|-----------|-----------|
| DBE2 | Consulta com paginação, filtros e ordenação | `GET /api/tasks` (`src/lib/task-service.ts`) e tela principal |
| BD2 | Inclusão, alteração e exclusão | `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` |
| QSS | Relatório SonarQube do backend | `sonar-project.properties` + instruções abaixo |

### API

`GET /api/tasks?page=1&pageSize=10&q=texto&status=pendente&priority=alta&category=Pessoal&sortBy=dueDate&order=asc`

- `status`: `pendente | em_andamento | concluida`
- `priority`: `baixa | media | alta`
- `sortBy`: `createdAt | dueDate | title | priority | status`
- `order`: `asc | desc`

Resposta: `{ items, total, page, pageSize, totalPages, categories }`.

`POST /api/tasks` e `PUT /api/tasks/:id` recebem
`{ title, description, status, priority, category, dueDate }` (validação no servidor, retorna `422` com a lista de erros).
`DELETE /api/tasks/:id` retorna `204`.

## Executando localmente

```bash
npm install
# defina DATABASE_URL no .env
npx drizzle-kit push      # cria a tabela tasks
npm run dev
```

## Relatório SonarQube (QSS)

```bash
docker compose -f docker-compose.sonar.yml up -d     # http://localhost:9000 (admin/admin)
# crie o projeto "todo-list-tarefas" e gere um token, depois:
npx sonarqube-scanner -Dsonar.host.url=http://localhost:9000 -Dsonar.token=<TOKEN>
```

O escopo analisado (`sonar.sources`) é o backend: `src/app/api`, `src/lib` e `src/db`.
Tire prints do dashboard (Quality Gate, Bugs, Vulnerabilities, Security Hotspots, Code Smells) para os slides.

Práticas aplicadas para a qualidade/segurança do backend: consultas parametrizadas via Drizzle (sem SQL
concatenado), escape de curingas no `ILIKE`, whitelist de campos de ordenação, validação de entrada,
limite de `pageSize`, e funções pequenas e tipadas.
