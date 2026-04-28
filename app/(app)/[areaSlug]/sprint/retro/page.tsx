import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { RetroForm } from "@/components/sprint/retro-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireAreaMembership } from "@/lib/area"
import { getActiveSprint } from "@/lib/sprint-server"

export default async function RetroPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const sprint = await getActiveSprint(area.id)

  if (!sprint) {
    return (
      <div className="space-y-6 p-6 md:p-8">
        <Link
          href={`/${areaSlug}/sprint`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Sprint
        </Link>
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <p className="text-lg font-medium">Ingen aktiv sprint</p>
            <p className="text-sm text-muted-foreground">
              Retro skrives når en sprint er aktiv. Tidligere retros finner du
              under Historikk.
            </p>
            <Link href={`/${areaSlug}/sprint/history`}>
              <Button variant="outline">Historikk</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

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
        <h1 className="text-2xl font-semibold">Retro: {sprint.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Reflekter over sprinten før du avslutter den.
        </p>
      </header>

      <div className="max-w-2xl">
        <RetroForm areaSlug={areaSlug} sprint={sprint} />
      </div>
    </div>
  )
}
