import type { AreaWithRole } from "@/lib/area"
import type { Profile } from "@/lib/profile"
import { MobileBottomNav } from "./mobile-bottom-nav"
import { Sidebar } from "./sidebar"
import { TopBar } from "./top-bar"

export function AppShell({
  currentArea,
  userAreas,
  profile,
  children,
}: {
  currentArea: AreaWithRole
  userAreas: AreaWithRole[]
  profile: Profile | null
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar
        currentArea={currentArea}
        userAreas={userAreas}
        profile={profile}
      />
      <div className="flex flex-1 flex-col">
        <TopBar currentArea={currentArea} />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <MobileBottomNav
          currentArea={currentArea}
          userAreas={userAreas}
          profile={profile}
        />
      </div>
    </div>
  )
}
