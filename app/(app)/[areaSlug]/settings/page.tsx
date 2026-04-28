import { requireAreaMembership } from "@/lib/area"
import { GeneralSettingsForm } from "./general-form"

export default async function GeneralSettingsPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium">Generelt</h2>
      <GeneralSettingsForm area={area} canEdit={area.role === "owner"} />
    </div>
  )
}
