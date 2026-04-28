import Link from "next/link"
import { History, Plus } from "lucide-react"
import { SprintBoard } from "@/components/sprint/sprint-board"
import { SprintProgressBar } from "@/components/sprint/sprint-progress-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireAreaMembership } from "@/lib/area"
import { daysRemaining } from "@/lib/sprint"
import { getActiveSprint, getTasksForSprint } from "@/lib/sprint-server"
import { getAreaMembers } from "@/lib/task-server"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "short",
  })
}

export default async function ActiveSprintPage({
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
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Sprint</h1>
          <Link href={`/${areaSlug}/sprint/history`}>
            <Button variant="ghost" size="sm">
              <History className="h-4 w-4" />
              Historikk
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="text-lg font-medium">Ingen aktiv sprint</p>
            <p className="text-sm text-muted-foreground">
              Planlegg en ny to-ukers sprint for å komme i gang.
            </p>
            <Link href={`/${areaSlug}/sprint/planning`}>
              <Button>
                <Plus className="h-4 w-4" />
                Planlegg sprint
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const [tasks, members] = await Promise.all([
    getTasksForSprint(sprint.id),
    getAreaMembers(area.id),
  ])

  const daysLeft = daysRemaining(sprint.end_date)

  return (
    <div className="space-y-6 p-6 md:p-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{sprint.name}</h1>
            {sprint.goal ? (
              <p className="mt-1 text-sm italic text-muted-foreground">
                {sprint.goal}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDate(sprint.start_date)} – {formatDate(sprint.end_date)} ·{" "}
              {daysLeft} dager igjen
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/${areaSlug}/sprint/planning`}>
              <Button variant="outline" size="sm">
                Planlegging
              </Button>
            </Link>
            <Link href={`/${areaSlug}/sprint/retro`}>
              <Button variant="outline" size="sm">
                Retro
              </Button>
            </Link>
            <Link href={`/${areaSlug}/sprint/history`}>
              <Button variant="ghost" size="sm">
                <History className="h-4 w-4" />
                Historikk
              </Button>
            </Link>
          </div>
        </div>

        <SprintProgressBar tasks={tasks} />
      </header>

      {tasks.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Ingen oppgaver i sprinten ennå.
            </p>
            <Link href={`/${areaSlug}/sprint/planning`}>
              <Button variant="outline">Legg til fra backlog</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <SprintBoard areaSlug={areaSlug} members={members} tasks={tasks} />
      )}
    </div>
  )
}
