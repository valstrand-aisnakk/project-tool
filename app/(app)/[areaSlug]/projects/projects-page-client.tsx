"use client"

import Link from "next/link"
import { useState } from "react"
import { Plus } from "lucide-react"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { StatusPill } from "@/components/shared/status-pill"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Project } from "@/lib/project"

export function ProjectsPageClient({
  areaSlug,
  projects,
}: {
  areaSlug: string
  projects: Project[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <main className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Prosjekter</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Toppnivå-prosjekter i dette området.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Nytt prosjekt
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <h2 className="text-lg font-medium">Ingen prosjekter ennå</h2>
            <p className="text-sm text-muted-foreground">
              Opprett ditt første prosjekt for å komme i gang.
            </p>
            <Button onClick={() => setOpen(true)}>Opprett prosjekt</Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/${areaSlug}/projects/${p.id}`} className="block">
                <Card className="h-full transition-colors hover:bg-accent">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl" aria-hidden>
                        {p.icon ?? "📁"}
                      </span>
                      <div className="flex-1">
                        <p className="font-medium leading-tight">{p.name}</p>
                        {p.description ? (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {p.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <StatusPill status={p.status} />
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ProjectFormDialog
        mode={{ kind: "create", areaSlug }}
        open={open}
        onOpenChange={setOpen}
      />
    </main>
  )
}
