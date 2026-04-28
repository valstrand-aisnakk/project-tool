import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { SprintMetaForm } from "@/components/sprint/sprint-meta-form"
import { SprintPlanner } from "@/components/sprint/sprint-planner"
import { StartSprintButton } from "@/components/sprint/start-sprint-button"
import { requireAreaMembership } from "@/lib/area"
import {
  getActiveSprint,
  getBacklogTasksForArea,
  getTasksForSprint,
  getUpcomingSprint,
  type TaskWithProject,
} from "@/lib/sprint-server"
import { getAreaMembers } from "@/lib/task-server"
import { startSprint } from "@/app/(app)/[areaSlug]/sprint/sprint-actions"

export default async function PlanningPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const [upcomingSprint, activeSprint] = await Promise.all([
    getUpcomingSprint(area.id),
    getActiveSprint(area.id),
  ])

  const backHref = activeSprint
    ? `/${areaSlug}/sprint`
    : `/${areaSlug}/sprint/history`

  if (!upcomingSprint) {
    return (
      <div className="space-y-6 p-6 md:p-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Tilbake
        </Link>
        <header>
          <h1 className="text-2xl font-semibold">Planlegg sprint</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Opprett en ny upcoming sprint, så kan du dra oppgaver fra backlog
            inn i den.
          </p>
        </header>
        <div className="max-w-xl">
          <SprintMetaForm areaSlug={areaSlug} sprint={null} />
        </div>
      </div>
    )
  }

  const [sprintTasks, backlogTasks, members] = await Promise.all([
    getTasksForSprint(upcomingSprint.id),
    getBacklogTasksForArea(area.id),
    getAreaMembers(area.id),
  ])

  const plannerTasks: TaskWithProject[] = [...backlogTasks, ...sprintTasks]

  return (
    <div className="space-y-6 p-6 md:p-8">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Tilbake
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Planlegg sprint</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {upcomingSprint.name} ({sprintTasks.length} oppgave
            {sprintTasks.length === 1 ? "" : "r"} lagt til)
          </p>
        </div>
        <form action={startSprint}>
          <input type="hidden" name="areaSlug" value={areaSlug} />
          <input type="hidden" name="sprintId" value={upcomingSprint.id} />
          <StartSprintButton />
        </form>
      </header>

      <details className="rounded-lg border bg-muted/20 p-4 text-sm">
        <summary className="cursor-pointer font-medium">
          Rediger sprint-info
        </summary>
        <div className="mt-4">
          <SprintMetaForm areaSlug={areaSlug} sprint={upcomingSprint} />
        </div>
      </details>

      <SprintPlanner
        areaSlug={areaSlug}
        sprintId={upcomingSprint.id}
        initialTasks={plannerTasks}
        members={members}
      />
    </div>
  )
}
