"use server"

import { redirect } from "next/navigation"
import { setLastAreaSlug } from "@/lib/cookies"
import { createClient } from "@/lib/supabase/server"

export type AcceptState = { error: string | null }

export async function acceptInvitation(
  _prev: AcceptState,
  formData: FormData,
): Promise<AcceptState> {
  const token = String(formData.get("token") ?? "")
  if (!token) return { error: "Ugyldig invitasjon." }

  const supabase = await createClient()
  const { data: areaId, error } = await supabase.rpc("accept_invitation", {
    _token: token,
  })

  if (error || !areaId) {
    return { error: error?.message ?? "Klarte ikke å akseptere invitasjon." }
  }

  const { data: area } = await supabase
    .from("areas")
    .select("slug")
    .eq("id", areaId)
    .maybeSingle()
  const slug = area?.slug

  if (!slug) {
    return { error: "Område ble ikke funnet etter aksept." }
  }

  await setLastAreaSlug(slug)
  redirect(`/${slug}`)
}
