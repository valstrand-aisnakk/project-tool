import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export type AreaRole = "owner" | "member" | "viewer"

export type Area = {
  id: string
  name: string
  slug: string
  icon: string | null
  description: string | null
  created_at: string
  created_by: string | null
}

export type AreaWithRole = Area & { role: AreaRole }

export async function getUserAreas(): Promise<AreaWithRole[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("area_members")
    .select(
      "role, joined_at, areas(id, name, slug, icon, description, created_at, created_by)",
    )
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false })

  if (error || !data) return []

  return data
    .map((row) => {
      if (!row.areas) return null
      const area = row.areas as unknown as Area
      return { ...area, role: row.role as AreaRole }
    })
    .filter((x): x is AreaWithRole => x !== null)
}

export async function getAreaBySlug(
  slug: string,
): Promise<AreaWithRole | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: area } = await supabase
    .from("areas")
    .select("*")
    .eq("slug", slug)
    .maybeSingle()
  if (!area) return null

  const { data: membership } = await supabase
    .from("area_members")
    .select("role")
    .eq("area_id", area.id)
    .eq("user_id", user.id)
    .maybeSingle()
  if (!membership) return null

  return { ...(area as Area), role: membership.role as AreaRole }
}

export async function requireAreaMembership(
  slug: string,
): Promise<AreaWithRole> {
  const area = await getAreaBySlug(slug)
  if (!area) notFound()
  return area
}
