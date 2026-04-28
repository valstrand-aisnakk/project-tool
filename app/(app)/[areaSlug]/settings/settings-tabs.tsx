"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function SettingsTabs({
  slug,
  isOwner,
}: {
  slug: string
  isOwner: boolean
}) {
  const pathname = usePathname()

  const tabs = [
    { href: `/${slug}/settings`, label: "Generelt", exact: true },
    { href: `/${slug}/settings/members`, label: "Medlemmer", exact: false },
    ...(isOwner
      ? [{ href: `/${slug}/settings/danger`, label: "Slett område", exact: false }]
      : []),
  ]

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <nav className="flex gap-1 border-b">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "border-b-2 px-3 py-2 text-sm transition-colors",
            isActive(tab.href, tab.exact)
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
