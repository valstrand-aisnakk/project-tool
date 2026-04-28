import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getUserAreas } from "@/lib/area"

export default async function AreasPage() {
  const areas = await getUserAreas()

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mine områder</h1>
        <Link href="/areas/new">
          <Button>Nytt område</Button>
        </Link>
      </div>

      {areas.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <h2 className="text-lg font-medium">Du har ingen områder ennå</h2>
            <p className="text-sm text-muted-foreground">
              Opprett ditt første område for å komme i gang, eller be en
              kollega/familiemedlem om en invitasjons-lenke.
            </p>
            <Link href="/areas/new">
              <Button>Opprett område</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {areas.map((area) => (
            <li key={area.id}>
              <Link href={`/${area.slug}`} className="block">
                <Card className="transition-colors hover:bg-accent">
                  <CardContent className="flex items-center gap-4 p-6">
                    <span className="text-3xl" aria-hidden>
                      {area.icon ?? "📁"}
                    </span>
                    <div>
                      <p className="font-medium">{area.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {area.role}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
