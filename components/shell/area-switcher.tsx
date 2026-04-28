"use client"

import Link from "next/link"
import { Check, ChevronsUpDown, List, Plus } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AreaWithRole } from "@/lib/area"

export function AreaSwitcher({
  currentArea,
  userAreas,
  onNavigate,
}: {
  currentArea: AreaWithRole
  userAreas: AreaWithRole[]
  onNavigate?: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md p-2 text-sm hover:bg-muted">
        <span className="text-xl" aria-hidden>
          {currentArea.icon ?? "📁"}
        </span>
        <span className="flex-1 truncate text-left font-medium">
          {currentArea.name}
        </span>
        <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Områder</DropdownMenuLabel>
        {userAreas.map((area) => (
          <DropdownMenuItem
            key={area.id}
            render={<Link href={`/${area.slug}`} />}
            onClick={onNavigate}
            className="flex items-center gap-2"
          >
            <span aria-hidden>{area.icon ?? "📁"}</span>
            <span className="flex-1 truncate">{area.name}</span>
            {area.id === currentArea.id ? (
              <Check className="h-4 w-4" />
            ) : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href="/areas/new" />}
          onClick={onNavigate}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          <span>Nytt område</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href="/areas" />}
          onClick={onNavigate}
          className="flex items-center gap-2"
        >
          <List className="h-4 w-4" />
          <span>Mine områder</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
