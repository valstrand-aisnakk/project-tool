import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import type { Project } from "@/lib/project"

export async function getTopLevelProjects(areaId: string): Promise<Project[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("area_id", areaId)
    .eq("level", 0)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
  return (data ?? []) as Project[]
}

export async function getSubProjects(parentId: string): Promise<Project[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("parent_id", parentId)
    .eq("level", 1)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
  return (data ?? []) as Project[]
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  return (data as Project | null) ?? null
}

export async function requireProject(
  id: string,
  areaId: string,
  expectedLevel: 0 | 1,
): Promise<Project> {
  const project = await getProject(id)
  if (!project) notFound()
  if (project.area_id !== areaId) notFound()
  if (project.level !== expectedLevel) notFound()
  return project
}

export async function requireSubProject(
  subId: string,
  parentId: string,
  areaId: string,
): Promise<Project> {
  const project = await getProject(subId)
  if (!project) notFound()
  if (project.area_id !== areaId) notFound()
  if (project.level !== 1) notFound()
  if (project.parent_id !== parentId) notFound()
  return project
}
