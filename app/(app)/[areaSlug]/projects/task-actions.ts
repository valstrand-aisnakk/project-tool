"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/task"

function parseStatus(input: unknown, fallback: TaskStatus = "planned"): TaskStatus {
  const v = String(input ?? "")
  return TASK_STATUSES.includes(v as TaskStatus)
    ? (v as TaskStatus)
    : fallback
}

function parsePriority(
  input: unknown,
  fallback: TaskPriority = "normal",
): TaskPriority {
  const v = String(input ?? "")
  return TASK_PRIORITIES.includes(v as TaskPriority)
    ? (v as TaskPriority)
    : fallback
}

function parseHours(input: unknown): number | null {
  const v = String(input ?? "").trim()
  if (!v) return null
  const n = Number(v.replace(",", "."))
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 10) / 10
}

function parseDate(input: unknown): string | null {
  const v = String(input ?? "").trim()
  if (!v) return null
  // Expect YYYY-MM-DD from <input type="date">
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  return v
}

function parseUuidOrNull(input: unknown): string | null {
  const v = String(input ?? "").trim()
  if (!v) return null
  // light validation; DB will reject malformed
  return /^[0-9a-f-]{30,40}$/i.test(v) ? v : null
}

export type TaskFormState = {
  error: string | null
  success: boolean
  taskId: string | null
}

const initialFormState: TaskFormState = {
  error: null,
  success: false,
  taskId: null,
}

export async function createTask(
  _prev: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const status = parseStatus(formData.get("status"))
  const priority = parsePriority(formData.get("priority"))
  const assignedTo = parseUuidOrNull(formData.get("assignedTo"))
  const dueDate = parseDate(formData.get("dueDate"))
  const estimatedHours = parseHours(formData.get("estimatedHours"))

  if (title.length < 1 || title.length > 200) {
    return { ...initialFormState, error: "Tittel må være 1–200 tegn." }
  }
  if (!projectId) {
    return { ...initialFormState, error: "Mangler prosjekt-ID." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ...initialFormState, error: "Ikke innlogget." }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      project_id: projectId,
      title,
      description,
      status,
      priority,
      assigned_to: assignedTo,
      due_date: dueDate,
      estimated_hours: estimatedHours,
      created_by: user.id,
    })
    .select("id")
    .single()

  if (error || !data) {
    return {
      ...initialFormState,
      error: error?.message ?? "Klarte ikke å opprette oppgave.",
    }
  }

  revalidatePath(`/${areaSlug}/projects/${projectId}`)
  return { error: null, success: true, taskId: data.id as string }
}

export async function updateTask(
  _prev: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const id = String(formData.get("id") ?? "")
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const status = parseStatus(formData.get("status"))
  const priority = parsePriority(formData.get("priority"))
  const assignedTo = parseUuidOrNull(formData.get("assignedTo"))
  const dueDate = parseDate(formData.get("dueDate"))
  const estimatedHours = parseHours(formData.get("estimatedHours"))

  if (!id) return { ...initialFormState, error: "Mangler oppgave-ID." }
  if (title.length < 1 || title.length > 200) {
    return { ...initialFormState, error: "Tittel må være 1–200 tegn." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("tasks")
    .update({
      title,
      description,
      status,
      priority,
      assigned_to: assignedTo,
      due_date: dueDate,
      estimated_hours: estimatedHours,
    })
    .eq("id", id)

  if (error) return { ...initialFormState, error: error.message }

  revalidatePath(`/${areaSlug}/projects/${projectId}`)
  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${id}`)
  return { error: null, success: true, taskId: id }
}

export async function moveTask(args: {
  taskId: string
  status: TaskStatus
  areaSlug: string
  projectId: string
}) {
  if (!args.taskId) return

  const supabase = await createClient()
  await supabase
    .from("tasks")
    .update({ status: args.status })
    .eq("id", args.taskId)

  revalidatePath(`/${args.areaSlug}/projects/${args.projectId}`)
}

export async function deleteTask(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const redirectTo = String(formData.get("redirectTo") ?? "")

  const supabase = await createClient()
  await supabase.from("tasks").delete().eq("id", taskId)

  revalidatePath(`/${areaSlug}/projects/${projectId}`)
  if (redirectTo) redirect(redirectTo)
}

export type TaskNotesState = { error: string | null; savedAt: string | null }
const initialNotesState: TaskNotesState = { error: null, savedAt: null }

export async function updateTaskNotes(
  _prev: TaskNotesState,
  formData: FormData,
): Promise<TaskNotesState> {
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const notes = String(formData.get("notes") ?? "")

  if (!taskId) return { ...initialNotesState, error: "Mangler oppgave-ID." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("tasks")
    .update({ notes: notes.trim() ? notes : null })
    .eq("id", taskId)

  if (error) return { ...initialNotesState, error: error.message }

  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${taskId}`)
  return { error: null, savedAt: new Date().toISOString() }
}

export type TaskTitleState = { error: string | null; success: boolean }

export async function updateTaskTitle(
  _prev: TaskTitleState,
  formData: FormData,
): Promise<TaskTitleState> {
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const title = String(formData.get("title") ?? "").trim()

  if (!taskId) return { error: "Mangler oppgave-ID.", success: false }
  if (title.length < 1 || title.length > 200) {
    return { error: "Tittel må være 1–200 tegn.", success: false }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("tasks")
    .update({ title })
    .eq("id", taskId)

  if (error) return { error: error.message, success: false }

  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${taskId}`)
  return { error: null, success: true }
}

export async function quickUpdateTaskStatus(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const status = parseStatus(formData.get("status"))

  if (!taskId) return

  const supabase = await createClient()
  await supabase.from("tasks").update({ status }).eq("id", taskId)

  revalidatePath(`/${areaSlug}/projects/${projectId}`)
  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${taskId}`)
}
