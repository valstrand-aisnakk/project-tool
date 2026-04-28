import { AppShell } from "@/components/shell/app-shell"
import { getUserAreas, requireAreaMembership } from "@/lib/area"
import { getCurrentProfile } from "@/lib/profile-server"

// The last-area cookie is set by middleware (cookie writes are not allowed
// in Server Components — see middleware.ts).
export default async function AreaLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const [userAreas, profile] = await Promise.all([
    getUserAreas(),
    getCurrentProfile(),
  ])

  return (
    <AppShell currentArea={area} userAreas={userAreas} profile={profile}>
      {children}
    </AppShell>
  )
}
