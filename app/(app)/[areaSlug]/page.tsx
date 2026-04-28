import { requireAreaMembership } from "@/lib/area"

export default async function AreaDashboardPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)

  return (
    <div className="space-y-4 p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-semibold">
          {area.icon ? `${area.icon} ` : ""}Velkommen til {area.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Dashboard kommer i fase 9.
        </p>
      </div>
      <div className="rounded-md border bg-muted/30 p-4 text-sm">
        <p>Du er innlogget som <span className="capitalize">{area.role}</span> i dette området.</p>
        <p className="mt-2 text-muted-foreground">
          Bruk sidebaren (eller bottom nav på mobil) for å navigere. I fase 2
          kan du teste områdebytte, opprette nye områder og bla i innstillinger.
        </p>
      </div>
    </div>
  )
}
