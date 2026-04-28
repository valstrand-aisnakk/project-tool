"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type CommentState = {
  error: string | null
  success: boolean
}

const initial: CommentState = { error: null, success: false }

export async function addComment(
  _prev: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")
  const body = String(formData.get("body") ?? "").trim()

  if (!taskId) return { ...initial, error: "Mangler oppgave-ID." }
  if (body.length < 1 || body.length > 4000) {
    return { ...initial, error: "Kommentar må være 1–4000 tegn." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ...initial, error: "Ikke innlogget." }

  const { error } = await supabase
    .from("comments")
    .insert({ task_id: taskId, author_id: user.id, body })

  if (error) return { ...initial, error: error.message }

  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${taskId}`)
  return { error: null, success: true }
}

export async function deleteComment(formData: FormData) {
  const commentId = String(formData.get("commentId") ?? "")
  const taskId = String(formData.get("taskId") ?? "")
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const projectId = String(formData.get("projectId") ?? "")

  if (!commentId) return

  const supabase = await createClient()
  await supabase.from("comments").delete().eq("id", commentId)

  revalidatePath(`/${areaSlug}/projects/${projectId}/tasks/${taskId}`)
}
