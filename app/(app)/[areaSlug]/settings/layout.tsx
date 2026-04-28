import { requireAreaMembership } from "@/lib/area"
import { SettingsTabs } from "./settings-tabs"

export default async function SettingsLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-semibold">Innstillinger</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {area.icon ? `${area.icon} ` : ""}
          {area.name}
        </p>
      </div>
      <SettingsTabs slug={areaSlug} isOwner={area.role === "owner"} />
      <div className="max-w-2xl">{children}</div>
    </div>
  )
}
