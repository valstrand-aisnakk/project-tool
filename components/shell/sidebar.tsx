import type { AreaWithRole } from "@/lib/area"
import type { Profile } from "@/lib/profile"
import { SidebarBody } from "./sidebar-body"

export function Sidebar({
  currentArea,
  userAreas,
  profile,
}: {
  currentArea: AreaWithRole
  userAreas: AreaWithRole[]
  profile: Profile | null
}) {
  return (
    <aside className="hidden md:flex md:w-[220px] md:shrink-0 md:flex-col md:border-r md:bg-sidebar">
      <SidebarBody
        currentArea={currentArea}
        userAreas={userAreas}
        profile={profile}
      />
    </aside>
  )
}
