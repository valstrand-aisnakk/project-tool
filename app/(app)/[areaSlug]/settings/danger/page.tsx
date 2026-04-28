import { notFound } from "next/navigation"
import { requireAreaMembership } from "@/lib/area"
import { DeleteAreaForm } from "./delete-form"

export default async function DangerSettingsPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  if (area.role !== "owner") notFound()

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-destructive">Slett område</h2>
      <p className="text-sm text-muted-foreground">
        Sletter området <span className="font-medium">{area.name}</span> og alt
        innholdet (prosjekter, oppgaver, sprinter, filer, budsjett). Dette kan
        ikke angres.
      </p>
      <DeleteAreaForm slug={area.slug} areaName={area.name} />
    </div>
  )
}
