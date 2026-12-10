import type { Task } from "@/db/schema";

/** Task as received by the browser (dates are serialized as ISO strings). */
export type TaskDto = Omit<Task, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export interface TaskPageDto {
  items: TaskDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: string[];
}
