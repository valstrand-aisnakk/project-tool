"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Folder, Home, Menu, Search, Zap } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { AreaWithRole } from "@/lib/area"
import type { Profile } from "@/lib/profile"
import { SidebarBody } from "./sidebar-body"

export function MobileBottomNav({
  currentArea,
  userAreas,
  profile,
}: {
  currentArea: AreaWithRole
  userAreas: AreaWithRole[]
  profile: Profile | null
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const slug = currentArea.slug

  const items = [
    { href: `/${slug}`, label: "Hjem", icon: Home, exact: true },
    { href: `/${slug}/sprint`, label: "Sprint", icon: Zap, exact: false },
    { href: `/${slug}/projects`, label: "Prosjekt", icon: Folder, exact: false },
    { href: `/${slug}/search`, label: "Søk", icon: Search, exact: false },
  ]

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t bg-background md:hidden">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 text-xs",
              isActive(item.href, item.exact)
                ? "text-foreground"
                : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        )
      })}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="flex flex-1 flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
          <Menu className="h-5 w-5" />
          <span>Mer</span>
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Meny</SheetTitle>
          </SheetHeader>
          <SidebarBody
            currentArea={currentArea}
            userAreas={userAreas}
            profile={profile}
            onNavigate={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </nav>
  )
}
