import { TaskManager } from "@/components/task-manager";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6">
      <TaskManager />
    </main>
  );
}
