"use client"

import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { initialsFromName, type Profile } from "@/lib/profile"
import { createClient } from "@/lib/supabase/client"

export function UserMenu({ profile }: { profile: Profile | null }) {
  const router = useRouter()
  if (!profile) return null

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-md p-2 text-sm hover:bg-muted">
        <Avatar className="h-7 w-7">
          <AvatarFallback
            className="text-xs"
            style={{ backgroundColor: profile.color, color: "#fff" }}
          >
            {initialsFromName(profile.display_name)}
          </AvatarFallback>
        </Avatar>
        <span className="flex-1 truncate text-left">
          {profile.display_name}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium">{profile.display_name}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>Logg ut</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
