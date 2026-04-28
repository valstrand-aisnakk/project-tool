import { redirect } from "next/navigation"
import { getUserAreas } from "@/lib/area"
import { getLastAreaSlug } from "@/lib/cookies"

export default async function HomePage() {
  const areas = await getUserAreas()

  if (areas.length === 0) {
    redirect("/areas")
  }

  const lastSlug = await getLastAreaSlug()
  const target = areas.find((a) => a.slug === lastSlug) ?? areas[0]

  redirect(`/${target.slug}`)
}
