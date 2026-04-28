export type TaskStatus =
  | "idea"
  | "planned"
  | "active"
  | "review"
  | "done"
  | "parked"

export type TaskPriority = "low" | "normal" | "high"

export type Task = {
  id: string
  project_id: string
  sprint_id: string | null
  title: string
  description: string | null
  notes: string | null
  status: TaskStatus
  priority: TaskPriority | null
  assigned_to: string | null
  estimated_hours: number | null
  actual_hours: number | null
  due_date: string | null
  completed_at: string | null
  sort_order: number
  created_at: string
  created_by: string | null
}

export type Comment = {
  id: string
  task_id: string
  author_id: string
  body: string
  created_at: string
}

export const TASK_STATUSES: TaskStatus[] = [
  "idea",
  "planned",
  "active",
  "review",
  "done",
  "parked",
]

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  idea: "Idé",
  planned: "Planlagt",
  active: "Aktiv",
  review: "Review",
  done: "Ferdig",
  parked: "Parkert",
}

// Statuser som vises som Kanban-kolonner. Idé og parkert vises i backlog/skjult.
export const KANBAN_COLUMNS: TaskStatus[] = [
  "planned",
  "active",
  "review",
  "done",
]

export const KANBAN_COLUMN_LABELS: Record<TaskStatus, string> = {
  ...TASK_STATUS_LABELS,
  planned: "Skal gjøres",
}

export const TASK_PRIORITIES: TaskPriority[] = ["low", "normal", "high"]

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Lav",
  normal: "Normal",
  high: "Høy",
}
