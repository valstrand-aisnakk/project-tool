import { redirect } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from "@/lib/supabase/server"
import { AcceptInvitationForm } from "./form"

type InvitationInfo = {
  id: string
  area_id: string
  area_name: string
  area_slug: string
  area_icon: string | null
  email: string
  role: string
  expires_at: string
  accepted_at: string | null
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?next=/invite/${encodeURIComponent(token)}`)
  }

  const { data, error } = await supabase.rpc("get_invitation_by_token", {
    _token: token,
  })

  const invitation = (Array.isArray(data) ? data[0] : data) as
    | InvitationInfo
    | null
    | undefined

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Invitasjon</CardTitle>
          <CardDescription>
            {error
              ? "Kunne ikke laste invitasjonen."
              : !invitation
                ? "Denne invitasjonen finnes ikke eller er ugyldig."
                : invitation.accepted_at
                  ? "Denne invitasjonen er allerede akseptert."
                  : new Date(invitation.expires_at) < new Date()
                    ? "Denne invitasjonen er utløpt."
                    : `Du har blitt invitert til ${invitation.area_name} som ${invitation.role}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invitation &&
          !invitation.accepted_at &&
          new Date(invitation.expires_at) >= new Date() ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-md border bg-muted/30 p-3">
                <span className="text-2xl" aria-hidden>
                  {invitation.area_icon ?? "📁"}
                </span>
                <div>
                  <p className="text-sm font-medium">{invitation.area_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Rolle: {invitation.role}
                  </p>
                </div>
              </div>
              <AcceptInvitationForm token={token} />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </main>
  )
}
