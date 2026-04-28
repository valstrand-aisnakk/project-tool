export type SprintStatus = "upcoming" | "active" | "completed"

export type Sprint = {
  id: string
  area_id: string
  name: string
  start_date: string
  end_date: string
  goal: string | null
  status: SprintStatus
  retro_what_went_well: string | null
  retro_what_didnt: string | null
  retro_next_time: string | null
  created_at: string
}

export const SPRINT_STATUS_LABELS: Record<SprintStatus, string> = {
  upcoming: "Kommende",
  active: "Aktiv",
  completed: "Fullført",
}

export function defaultSprintDates(): { start: string; end: string } {
  const today = new Date()
  const start = today.toISOString().slice(0, 10)
  const end = new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  return { start, end }
}

export function daysBetween(a: string, b: string): number {
  const ms =
    new Date(b).getTime() - new Date(a).getTime()
  return Math.round(ms / (24 * 60 * 60 * 1000))
}

export function daysRemaining(endDate: string): number {
  const end = new Date(endDate)
  end.setHours(23, 59, 59, 999)
  const now = new Date()
  const ms = end.getTime() - now.getTime()
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)))
}
