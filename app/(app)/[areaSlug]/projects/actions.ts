"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/project"

export type ProjectFormState = {
  error: string | null
  success: boolean
}

const initialState: ProjectFormState = { error: null, success: false }

function parseStatus(input: unknown, fallback: ProjectStatus): ProjectStatus {
  const value = String(input ?? "")
  return PROJECT_STATUSES.includes(value as ProjectStatus)
    ? (value as ProjectStatus)
    : fallback
}

export async function createProject(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const name = String(formData.get("name") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const status = parseStatus(formData.get("status"), "idea")
  const parentId = String(formData.get("parentId") ?? "") || null

  if (name.length < 1 || name.length > 200) {
    return { ...initialState, error: "Navn må være 1–200 tegn." }
  }

  const supabase = await createClient()
  const { data: area } = await supabase
    .from("areas")
    .select("id")
    .eq("slug", areaSlug)
    .maybeSingle()
  if (!area) return { ...initialState, error: "Område finnes ikke." }

  const level = parentId ? 1 : 0

  if (parentId) {
    const { data: parent } = await supabase
      .from("projects")
      .select("id, level, area_id")
      .eq("id", parentId)
      .maybeSingle()
    if (!parent || parent.area_id !== area.id) {
      return { ...initialState, error: "Foreldre-prosjekt finnes ikke." }
    }
    if (parent.level !== 0) {
      return { ...initialState, error: "Delprosjekter kan ikke ha delprosjekter." }
    }
  }

  const { error } = await supabase.from("projects").insert({
    area_id: area.id,
    name,
    description,
    icon,
    status,
    parent_id: parentId,
    level,
  })

  if (error) {
    return { ...initialState, error: error.message }
  }

  revalidatePath(`/${areaSlug}/projects`)
  if (parentId) revalidatePath(`/${areaSlug}/projects/${parentId}`)
  return { error: null, success: true }
}

export async function updateProject(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const id = String(formData.get("id") ?? "")
  const name = String(formData.get("name") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const status = parseStatus(formData.get("status"), "idea")

  if (!id) return { ...initialState, error: "Mangler prosjekt-ID." }
  if (name.length < 1 || name.length > 200) {
    return { ...initialState, error: "Navn må være 1–200 tegn." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("projects")
    .update({ name, description, icon, status })
    .eq("id", id)

  if (error) return { ...initialState, error: error.message }

  revalidatePath(`/${areaSlug}/projects`)
  revalidatePath(`/${areaSlug}/projects/${id}`)
  return { error: null, success: true }
}

export async function deleteProject(formData: FormData) {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const id = String(formData.get("id") ?? "")
  const redirectTo = String(formData.get("redirectTo") ?? "")

  const supabase = await createClient()
  await supabase.from("projects").delete().eq("id", id)

  revalidatePath(`/${areaSlug}/projects`)
  if (redirectTo) redirect(redirectTo)
}

export type NotesState = { error: string | null; savedAt: string | null }

const initialNotesState: NotesState = { error: null, savedAt: null }

export async function updateProjectNotes(
  _prev: NotesState,
  formData: FormData,
): Promise<NotesState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const id = String(formData.get("id") ?? "")
  const notes = String(formData.get("notes") ?? "")

  if (!id) return { ...initialNotesState, error: "Mangler prosjekt-ID." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("projects")
    .update({ notes: notes.trim() ? notes : null })
    .eq("id", id)

  if (error) return { ...initialNotesState, error: error.message }

  revalidatePath(`/${areaSlug}/projects/${id}`)
  return { error: null, savedAt: new Date().toISOString() }
}
