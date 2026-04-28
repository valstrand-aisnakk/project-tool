export type ProjectStatus =
  | "idea"
  | "planned"
  | "active"
  | "review"
  | "done"
  | "parked"

export type Project = {
  id: string
  area_id: string
  name: string
  description: string | null
  notes: string | null
  status: ProjectStatus
  icon: string | null
  color: string | null
  parent_id: string | null
  level: 0 | 1
  sort_order: number
  created_at: string
  created_by: string | null
}

export const PROJECT_STATUSES: ProjectStatus[] = [
  "idea",
  "planned",
  "active",
  "review",
  "done",
  "parked",
]

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: "Idé",
  planned: "Planlagt",
  active: "Aktiv",
  review: "Review",
  done: "Ferdig",
  parked: "Parkert",
}
