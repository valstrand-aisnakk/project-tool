"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  DollarSign,
  Folder,
  LayoutDashboard,
  Paperclip,
  Search,
  Settings,
  Zap,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { AreaWithRole } from "@/lib/area"
import type { Profile } from "@/lib/profile"
import { AreaSwitcher } from "./area-switcher"
import { UserMenu } from "./user-menu"

type NavLink = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

export function SidebarBody({
  currentArea,
  userAreas,
  profile,
  onNavigate,
}: {
  currentArea: AreaWithRole
  userAreas: AreaWithRole[]
  profile: Profile | null
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const slug = currentArea.slug

  const items: NavLink[] = [
    { href: `/${slug}`, label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: `/${slug}/sprint`, label: "Sprint", icon: Zap },
    { href: `/${slug}/projects`, label: "Prosjekter", icon: Folder },
    { href: `/${slug}/budget`, label: "Budsjett", icon: DollarSign },
    { href: `/${slug}/files`, label: "Filer", icon: Paperclip },
    { href: `/${slug}/search`, label: "Søk", icon: Search },
  ]

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <AreaSwitcher
          currentArea={currentArea}
          userAreas={userAreas}
          onNavigate={onNavigate}
        />
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href, item.exact)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <Separator />

      <div className="space-y-1 p-3">
        <Link
          href={`/${slug}/settings`}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
            isActive(`/${slug}/settings`)
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Settings className="h-4 w-4" />
          Innstillinger
        </Link>
        <UserMenu profile={profile} />
      </div>
    </div>
  )
}
