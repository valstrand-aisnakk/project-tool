import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import type { Comment, Task } from "@/lib/task"

export async function getTasksForProject(projectId: string): Promise<Task[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("tasks")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
  return (data ?? []) as Task[]
}

export async function getTask(id: string): Promise<Task | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  return (data as Task | null) ?? null
}

export async function requireTask(
  taskId: string,
  projectId: string,
): Promise<Task> {
  const task = await getTask(taskId)
  if (!task) notFound()
  if (task.project_id !== projectId) notFound()
  return task
}

export async function getCommentsForTask(taskId: string): Promise<Comment[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("comments")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true })
  return (data ?? []) as Comment[]
}

export type AreaMember = {
  user_id: string
  role: string
  display_name: string
  color: string
}

export async function getAreaMembers(areaId: string): Promise<AreaMember[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("area_members")
    .select("user_id, role, profiles(display_name, color)")
    .eq("area_id", areaId)
    .order("joined_at", { ascending: true })

  return (data ?? [])
    .map((row) => {
      const profiles = row.profiles as unknown as
        | { display_name: string; color: string }
        | null
      if (!profiles) return null
      return {
        user_id: row.user_id as string,
        role: row.role as string,
        display_name: profiles.display_name,
        color: profiles.color,
      }
    })
    .filter((x): x is AreaMember => x !== null)
}
