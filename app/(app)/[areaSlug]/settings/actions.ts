"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { clearLastAreaSlug, setLastAreaSlug } from "@/lib/cookies"
import { slugify } from "@/lib/slug"
import { createClient } from "@/lib/supabase/server"

export type UpdateAreaState = {
  error: string | null
  success: boolean
}

export async function updateArea(
  _prev: UpdateAreaState,
  formData: FormData,
): Promise<UpdateAreaState> {
  const currentSlug = String(formData.get("currentSlug") ?? "")
  const name = String(formData.get("name") ?? "").trim()
  const icon = String(formData.get("icon") ?? "").trim() || null
  const desiredSlug = slugify(String(formData.get("slug") ?? "").trim())

  if (name.length < 1 || name.length > 100) {
    return { error: "Navn må være 1–100 tegn.", success: false }
  }
  if (!desiredSlug) {
    return { error: "Slug må fylles inn.", success: false }
  }

  const supabase = await createClient()
  const { data: existing } = await supabase
    .from("areas")
    .select("id, slug")
    .eq("slug", currentSlug)
    .maybeSingle()
  if (!existing) {
    return { error: "Område finnes ikke.", success: false }
  }

  const { error } = await supabase
    .from("areas")
    .update({ name, icon, slug: desiredSlug })
    .eq("id", existing.id)

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug er allerede i bruk.", success: false }
    }
    return { error: error.message, success: false }
  }

  if (desiredSlug !== currentSlug) {
    await setLastAreaSlug(desiredSlug)
    redirect(`/${desiredSlug}/settings`)
  }

  revalidatePath(`/${desiredSlug}/settings`)
  return { error: null, success: true }
}

export async function deleteArea(formData: FormData) {
  const slug = String(formData.get("slug") ?? "")
  const confirmation = String(formData.get("confirm") ?? "")

  const supabase = await createClient()
  const { data: area } = await supabase
    .from("areas")
    .select("id, name")
    .eq("slug", slug)
    .maybeSingle()
  if (!area) redirect("/areas")

  if (confirmation !== area.name) {
    return { error: "Skriv inn områdets navn nøyaktig for å bekrefte." }
  }

  const { error } = await supabase.from("areas").delete().eq("id", area.id)
  if (error) {
    return { error: error.message }
  }

  await clearLastAreaSlug()
  redirect("/areas")
}
