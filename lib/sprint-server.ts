import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import type { Project } from "@/lib/project"
import type { Sprint } from "@/lib/sprint"
import type { Task } from "@/lib/task"

export type TaskWithProject = Task & {
  project: Pick<Project, "id" | "name" | "icon"> | null
}

export async function getActiveSprint(areaId: string): Promise<Sprint | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("sprints")
    .select("*")
    .eq("area_id", areaId)
    .eq("status", "active")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle()
  return (data as Sprint | null) ?? null
}

export async function getUpcomingSprint(
  areaId: string,
): Promise<Sprint | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("sprints")
    .select("*")
    .eq("area_id", areaId)
    .eq("status", "upcoming")
    .order("start_date", { ascending: true })
    .limit(1)
    .maybeSingle()
  return (data as Sprint | null) ?? null
}

export async function getCompletedSprints(
  areaId: string,
  limit = 50,
): Promise<Sprint[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("sprints")
    .select("*")
    .eq("area_id", areaId)
    .eq("status", "completed")
    .order("end_date", { ascending: false })
    .limit(limit)
  return (data ?? []) as Sprint[]
}

export async function getSprint(
  id: string,
  areaId: string,
): Promise<Sprint | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("sprints")
    .select("*")
    .eq("id", id)
    .eq("area_id", areaId)
    .maybeSingle()
  return (data as Sprint | null) ?? null
}

export async function requireSprint(
  id: string,
  areaId: string,
): Promise<Sprint> {
  const sprint = await getSprint(id, areaId)
  if (!sprint) notFound()
  return sprint
}

export async function getTasksForSprint(
  sprintId: string,
): Promise<TaskWithProject[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("tasks")
    .select("*, project:projects(id, name, icon)")
    .eq("sprint_id", sprintId)
    .order("status", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })

  return ((data ?? []) as unknown as TaskWithProject[]).map((row) => ({
    ...row,
    project: row.project ?? null,
  }))
}

export async function getBacklogTasksForArea(
  areaId: string,
): Promise<TaskWithProject[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("tasks")
    .select("*, project:projects!inner(id, name, icon, area_id)")
    .is("sprint_id", null)
    .eq("project.area_id", areaId)
    .order("created_at", { ascending: false })

  return ((data ?? []) as unknown as Array<
    Task & { project: { id: string; name: string; icon: string | null; area_id: string } | null }
  >).map((row) => ({
    ...row,
    project: row.project
      ? { id: row.project.id, name: row.project.name, icon: row.project.icon }
      : null,
  }))
}
