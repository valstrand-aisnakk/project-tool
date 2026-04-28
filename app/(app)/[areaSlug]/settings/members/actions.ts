"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

const ROLE_VALUES = ["owner", "member", "viewer"] as const
type Role = (typeof ROLE_VALUES)[number]

export type InviteState = {
  error: string | null
  link: string | null
  emailSent: boolean
}

const INITIAL_INVITE_STATE: InviteState = {
  error: null,
  link: null,
  emailSent: false,
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export async function inviteMember(
  _prev: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()
  const role = String(formData.get("role") ?? "member") as Role

  if (!email || !email.includes("@")) {
    return { ...INITIAL_INVITE_STATE, error: "Skriv inn en gyldig epost." }
  }
  if (!ROLE_VALUES.includes(role)) {
    return { ...INITIAL_INVITE_STATE, error: "Ugyldig rolle." }
  }

  const supabase = await createClient()
  const { data: area } = await supabase
    .from("areas")
    .select("id, name, slug")
    .eq("slug", areaSlug)
    .maybeSingle()
  if (!area) {
    return { ...INITIAL_INVITE_STATE, error: "Område finnes ikke." }
  }

  const { data: invitation, error } = await supabase
    .from("area_invitations")
    .upsert(
      { area_id: area.id, email, role, accepted_at: null },
      { onConflict: "area_id,email" },
    )
    .select("token")
    .single()

  if (error || !invitation) {
    return {
      ...INITIAL_INVITE_STATE,
      error: error?.message ?? "Klarte ikke å opprette invitasjon.",
    }
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  const link = `${baseUrl}/invite/${invitation.token}`

  let emailSent = false
  let sendError: string | undefined
  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend")
      const resend = new Resend(process.env.RESEND_API_KEY)
      const fromAddress =
        process.env.RESEND_FROM_EMAIL ?? "noreply@example.com"
      const { error: resendError } = await resend.emails.send({
        from: fromAddress,
        to: email,
        subject: `Invitasjon til ${area.name} på Furunes`,
        html:
          `<p>Du har blitt invitert til <strong>${escapeHtml(area.name)}</strong> på Furunes.</p>` +
          `<p><a href="${link}">Aksepter invitasjonen</a></p>` +
          `<p style="color:#888;font-size:12px">Lenken utløper om 7 dager.</p>`,
      })
      if (resendError) {
        sendError = resendError.message
      } else {
        emailSent = true
      }
    } catch (err) {
      sendError = err instanceof Error ? err.message : "ukjent feil"
    }
  }

  revalidatePath(`/${areaSlug}/settings/members`)

  return {
    error: sendError
      ? `Kunne ikke sende epost (${sendError}). Kopier lenken og send manuelt.`
      : null,
    link,
    emailSent,
  }
}

export async function removeMember(formData: FormData) {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const userId = String(formData.get("userId") ?? "")

  const supabase = await createClient()
  const { data: area } = await supabase
    .from("areas")
    .select("id")
    .eq("slug", areaSlug)
    .maybeSingle()
  if (!area) return

  await supabase
    .from("area_members")
    .delete()
    .eq("area_id", area.id)
    .eq("user_id", userId)

  revalidatePath(`/${areaSlug}/settings/members`)
}

export async function cancelInvitation(formData: FormData) {
  const areaSlug = String(formData.get("areaSlug") ?? "")
  const invitationId = String(formData.get("invitationId") ?? "")

  const supabase = await createClient()
  await supabase.from("area_invitations").delete().eq("id", invitationId)

  revalidatePath(`/${areaSlug}/settings/members`)
}
