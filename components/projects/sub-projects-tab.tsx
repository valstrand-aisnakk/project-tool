"use client"

import Link from "next/link"
import { useState } from "react"
import { Plus } from "lucide-react"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { StatusPill } from "@/components/shared/status-pill"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Project } from "@/lib/project"

export function SubProjectsTab({
  areaSlug,
  parentId,
  subProjects,
}: {
  areaSlug: string
  parentId: string
  subProjects: Project[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {subProjects.length === 0
            ? "Ingen delprosjekter ennå."
            : `${subProjects.length} delprosjekt${subProjects.length === 1 ? "" : "er"}.`}
        </p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Nytt delprosjekt
        </Button>
      </div>

      {subProjects.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {subProjects.map((sub) => (
            <li key={sub.id}>
              <Link
                href={`/${areaSlug}/projects/${parentId}/${sub.id}`}
                className="block"
              >
                <Card className="h-full transition-colors hover:bg-accent">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-start gap-3">
                      <span className="text-xl" aria-hidden>
                        {sub.icon ?? "📂"}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-tight">
                          {sub.name}
                        </p>
                        {sub.description ? (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {sub.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <StatusPill status={sub.status} />
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <ProjectFormDialog
        mode={{ kind: "create", areaSlug, parentId }}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}
