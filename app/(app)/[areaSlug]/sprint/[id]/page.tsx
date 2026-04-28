import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { StatusPill } from "@/components/shared/status-pill"
import { SprintProgressBar } from "@/components/sprint/sprint-progress-bar"
import { Card, CardContent } from "@/components/ui/card"
import { requireAreaMembership } from "@/lib/area"
import { SPRINT_STATUS_LABELS } from "@/lib/sprint"
import {
  getTasksForSprint,
  requireSprint,
  type TaskWithProject,
} from "@/lib/sprint-server"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export default async function SprintDetailPage({
  params,
}: {
  params: Promise<{ areaSlug: string; id: string }>
}) {
  const { areaSlug, id } = await params
  const area = await requireAreaMembership(areaSlug)
  const sprint = await requireSprint(id, area.id)
  const tasks = await getTasksForSprint(sprint.id)

  return (
    <div className="space-y-6 p-6 md:p-8">
      <Link
        href={`/${areaSlug}/sprint/history`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Historikk
      </Link>

      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{sprint.name}</h1>
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs">
            {SPRINT_STATUS_LABELS[sprint.status]}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDate(sprint.start_date)} – {formatDate(sprint.end_date)}
        </p>
        {sprint.goal ? (
          <p className="text-sm italic text-muted-foreground">{sprint.goal}</p>
        ) : null}
      </header>

      <SprintProgressBar tasks={tasks} />

      {(sprint.retro_what_went_well ||
        sprint.retro_what_didnt ||
        sprint.retro_next_time) && (
        <section className="space-y-4">
          <h2 className="text-lg font-medium">Retro</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <RetroCard
              title="Hva gikk bra"
              body={sprint.retro_what_went_well}
            />
            <RetroCard title="Hva gikk ikke" body={sprint.retro_what_didnt} />
            <RetroCard title="Til neste gang" body={sprint.retro_next_time} />
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-medium">
          Oppgaver ({tasks.length})
        </h2>
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ingen oppgaver knyttet til sprinten.
          </p>
        ) : (
          <TasksList areaSlug={areaSlug} tasks={tasks} />
        )}
      </section>
    </div>
  )
}

function RetroCard({ title, body }: { title: string; body: string | null }) {
  return (
    <Card>
      <CardContent className="space-y-2 p-4">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <p className="text-sm whitespace-pre-wrap">
          {body ?? <span className="text-muted-foreground">—</span>}
        </p>
      </CardContent>
    </Card>
  )
}

function TasksList({
  areaSlug,
  tasks,
}: {
  areaSlug: string
  tasks: TaskWithProject[]
}) {
  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            href={`/${areaSlug}/projects/${task.project_id}/tasks/${task.id}`}
            className="block rounded-md border p-3 transition-colors hover:bg-accent"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {task.project ? (
                  <p className="text-[11px] text-muted-foreground">
                    {task.project.icon ? `${task.project.icon} ` : ""}
                    {task.project.name}
                  </p>
                ) : null}
                <p className="text-sm font-medium">{task.title}</p>
                {task.description ? (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {task.description}
                  </p>
                ) : null}
              </div>
              <StatusPill status={task.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
