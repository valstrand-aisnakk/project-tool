"use server"

import { redirect } from "next/navigation"
import { setLastAreaSlug } from "@/lib/cookies"
import { randomSuffix, slugify } from "@/lib/slug"
import { createClient } from "@/lib/supabase/server"

export type CreateAreaState = { error: string | null }

export async function createArea(
  _prev: CreateAreaState,
  formData: FormData,
): Promise<CreateAreaState> {
  const name = String(formData.get("name") ?? "").trim()
  const icon = String(formData.get("icon") ?? "").trim() || null
  const desiredSlug = String(formData.get("slug") ?? "").trim()

  if (name.length < 1 || name.length > 100) {
    return { error: "Navn må være mellom 1 og 100 tegn." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: "Du er ikke innlogget." }
  }

  let slug = slugify(desiredSlug || name)
  if (!slug) slug = `omrade-${randomSuffix(6)}`

  let createdSlug: string | null = null

  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase.rpc("create_area_with_owner", {
      _name: name,
      _slug: slug,
      _icon: icon,
    })

    if (!error && data && data.length > 0) {
      createdSlug = data[0].slug as string
      break
    }

    if (error?.code === "23505") {
      slug = `${slugify(name) || "omrade"}-${randomSuffix(4)}`
      continue
    }

    return { error: error?.message ?? "Klarte ikke å opprette område." }
  }

  if (!createdSlug) {
    return { error: "Slug-konflikt — prøv et annet navn eller slug." }
  }

  await setLastAreaSlug(createdSlug)
  redirect(`/${createdSlug}`)
}
