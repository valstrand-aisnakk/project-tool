import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { requireAreaMembership } from "@/lib/area"
import { initialsFromName } from "@/lib/profile"
import { createClient } from "@/lib/supabase/server"
import { cancelInvitation, removeMember } from "./actions"
import { InviteForm } from "./invite-form"

type ProfileSummary = {
  id: string
  display_name: string
  color: string
}

type MemberRow = {
  user_id: string
  role: string
  joined_at: string
  profiles: ProfileSummary | null
}

type InvitationRow = {
  id: string
  email: string
  role: string
  expires_at: string
  created_at: string
}

export default async function MembersPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const isOwner = area.role === "owner"

  const supabase = await createClient()
  const [membersResult, invitationsResult] = await Promise.all([
    supabase
      .from("area_members")
      .select("user_id, role, joined_at, profiles(id, display_name, color)")
      .eq("area_id", area.id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("area_invitations")
      .select("id, email, role, expires_at, created_at")
      .eq("area_id", area.id)
      .is("accepted_at", null)
      .order("created_at", { ascending: false }),
  ])

  const members = (membersResult.data ?? []) as unknown as MemberRow[]
  const invitations = (invitationsResult.data ?? []) as InvitationRow[]

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-lg font-medium">Medlemmer</h2>
        <ul className="space-y-2">
          {members.map((m) => (
            <li
              key={m.user_id}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback
                    className="text-xs"
                    style={{
                      backgroundColor: m.profiles?.color ?? "#3b82f6",
                      color: "#fff",
                    }}
                  >
                    {initialsFromName(m.profiles?.display_name ?? "?")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    {m.profiles?.display_name ?? "Ukjent bruker"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Medlem siden {new Date(m.joined_at).toLocaleDateString("nb-NO")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={m.role === "owner" ? "default" : "secondary"}>
                  {m.role}
                </Badge>
                {isOwner && m.role !== "owner" ? (
                  <form action={removeMember}>
                    <input type="hidden" name="areaSlug" value={areaSlug} />
                    <input type="hidden" name="userId" value={m.user_id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Fjern
                    </Button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {isOwner ? (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Inviter ny</h2>
            <p className="text-sm text-muted-foreground">
              Invitasjons-epost sendes via Resend hvis konfigurert. Hvis ikke,
              vises en kopierbar lenke som du kan sende manuelt.
            </p>
            <InviteForm areaSlug={areaSlug} />
          </section>

          {invitations.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-lg font-medium">Ventende invitasjoner</h2>
              <ul className="space-y-2">
                {invitations.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{inv.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {inv.role} · utløper{" "}
                        {new Date(inv.expires_at).toLocaleDateString("nb-NO")}
                      </p>
                    </div>
                    <form action={cancelInvitation}>
                      <input type="hidden" name="areaSlug" value={areaSlug} />
                      <input type="hidden" name="invitationId" value={inv.id} />
                      <Button type="submit" variant="ghost" size="sm">
                        Trekk tilbake
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
