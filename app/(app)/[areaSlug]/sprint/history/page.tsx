import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { SprintCard } from "@/components/sprint/sprint-card"
import { Card, CardContent } from "@/components/ui/card"
import { requireAreaMembership } from "@/lib/area"
import { getCompletedSprints } from "@/lib/sprint-server"

export default async function SprintHistoryPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const sprints = await getCompletedSprints(area.id)

  return (
    <div className="space-y-6 p-6 md:p-8">
      <Link
        href={`/${areaSlug}/sprint`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Sprint
      </Link>

      <header>
        <h1 className="text-2xl font-semibold">Historikk</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tidligere fullførte sprinter.
        </p>
      </header>

      {sprints.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Ingen fullførte sprinter ennå.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {sprints.map((s) => (
            <li key={s.id}>
              <SprintCard areaSlug={areaSlug} sprint={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
