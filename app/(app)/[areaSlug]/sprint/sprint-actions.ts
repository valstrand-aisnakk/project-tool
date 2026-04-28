"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type SprintFormState = {
  error: string | null
  success: boolean
  sprintId: string | null
}

const initial: SprintFormState = {
  error: null,
  success: false,
  sprintId: null,
}

function parseDate(input: unknown): string | null {
  const v = String(input ?? "").trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  return v
}

export async function createOrUpdateSprint(
  _prev: SprintFormState,
  formData: FormData,
): Promise<SprintFormState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const sprintId = String(formData.get("sprintId") ?? "") || null
  const name = String(formData.get("name") ?? "").trim()
  const startDate = parseDate(formData.get("startDate"))
  const endDate = parseDate(formData.get("endDate"))
  const goal = String(formData.get("goal") ?? "").trim() || null

  if (name.length < 1 || name.length > 100) {
    return { ...initial, error: "Navn må være 1–100 tegn." }
  }
  if (!startDate || !endDate) {
    return { ...initial, error: "Start- og sluttdato må være satt." }
  }
  if (endDate < startDate) {
    return { ...initial, error: "Sluttdato må være etter startdato." }
  }

  const supabase = await createClient()
  const { data: area } = await supabase
    .from("areas")
    .select("id")
    .eq("slug", areaSlug)
    .maybeSingle()
  if (!area) return { ...initial, error: "Område finnes ikke." }

  if (sprintId) {
    const { error } = await supabase
      .from("sprints")
      .update({
        name,
        start_date: startDate,
        end_date: endDate,
        goal,
      })
      .eq("id", sprintId)
    if (error) return { ...initial, error: error.message }
    revalidatePath(`/${areaSlug}/sprint/planning`)
    return { error: null, success: true, sprintId }
  }

  const { data, error } = await supabase
    .from("sprints")
    .insert({
      area_id: area.id,
      name,
      start_date: startDate,
      end_date: endDate,
      goal,
      status: "upcoming",
    })
    .select("id")
    .single()
  if (error || !data) {
    return { ...initial, error: error?.message ?? "Klarte ikke å opprette sprint." }
  }

  revalidatePath(`/${areaSlug}/sprint/planning`)
  return { error: null, success: true, sprintId: data.id as string }
}

export async function startSprint(formData: FormData) {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const sprintId = String(formData.get("sprintId") ?? "")

  if (!sprintId) return

  const supabase = await createClient()
  await supabase
    .from("sprints")
    .update({ status: "active" })
    .eq("id", sprintId)

  revalidatePath(`/${areaSlug}/sprint`)
  revalidatePath(`/${areaSlug}/sprint/planning`)
  redirect(`/${areaSlug}/sprint`)
}

export type RetroState = { error: string | null; success: boolean }

const initialRetro: RetroState = { error: null, success: false }

export async function endSprint(
  _prev: RetroState,
  formData: FormData,
): Promise<RetroState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const sprintId = String(formData.get("sprintId") ?? "")
  const wentWell = String(formData.get("wentWell") ?? "").trim() || null
  const didnt = String(formData.get("didnt") ?? "").trim() || null
  const nextTime = String(formData.get("nextTime") ?? "").trim() || null

  if (!sprintId) return { ...initialRetro, error: "Mangler sprint-ID." }

  const supabase = await createClient()

  // Move unfinished tasks back to backlog
  const { error: moveErr } = await supabase
    .from("tasks")
    .update({ sprint_id: null })
    .eq("sprint_id", sprintId)
    .neq("status", "done")
  if (moveErr) return { ...initialRetro, error: moveErr.message }

  const { error: sprintErr } = await supabase
    .from("sprints")
    .update({
      status: "completed",
      retro_what_went_well: wentWell,
      retro_what_didnt: didnt,
      retro_next_time: nextTime,
    })
    .eq("id", sprintId)
  if (sprintErr) return { ...initialRetro, error: sprintErr.message }

  revalidatePath(`/${areaSlug}/sprint`)
  revalidatePath(`/${areaSlug}/sprint/retro`)
  revalidatePath(`/${areaSlug}/sprint/history`)
  redirect(`/${areaSlug}/sprint/history`)
}

export async function saveRetroDraft(
  _prev: RetroState,
  formData: FormData,
): Promise<RetroState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const sprintId = String(formData.get("sprintId") ?? "")
  const wentWell = String(formData.get("wentWell") ?? "").trim() || null
  const didnt = String(formData.get("didnt") ?? "").trim() || null
  const nextTime = String(formData.get("nextTime") ?? "").trim() || null

  if (!sprintId) return { ...initialRetro, error: "Mangler sprint-ID." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("sprints")
    .update({
      retro_what_went_well: wentWell,
      retro_what_didnt: didnt,
      retro_next_time: nextTime,
    })
    .eq("id", sprintId)
  if (error) return { ...initialRetro, error: error.message }

  revalidatePath(`/${areaSlug}/sprint/retro`)
  return { error: null, success: true }
}

export async function assignTaskToSprint(args: {
  taskId: string
  sprintId: string | null
  areaSlug: string
}) {
  if (!args.taskId) return

  const supabase = await createClient()
  await supabase
    .from("tasks")
    .update({ sprint_id: args.sprintId })
    .eq("id", args.taskId)

  revalidatePath(`/${args.areaSlug}/sprint`)
  revalidatePath(`/${args.areaSlug}/sprint/planning`)
}

export async function deleteSprint(formData: FormData) {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const sprintId = String(formData.get("sprintId") ?? "")

  if (!sprintId) return

  const supabase = await createClient()
  // Tasks' sprint_id will be set to null via ON DELETE SET NULL
  await supabase.from("sprints").delete().eq("id", sprintId)

  revalidatePath(`/${areaSlug}/sprint`)
  revalidatePath(`/${areaSlug}/sprint/planning`)
}
