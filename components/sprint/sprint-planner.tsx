"use client"

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { useMemo, useOptimistic, useTransition } from "react"
import { toast } from "sonner"
import { TaskCard } from "@/components/tasks/task-card"
import { assignTaskToSprint } from "@/app/(app)/[areaSlug]/sprint/sprint-actions"
import type { TaskWithProject } from "@/lib/sprint-server"
import type { Task } from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import { cn } from "@/lib/utils"

type Update = { taskId: string; sprintId: string | null }

export function SprintPlanner({
  areaSlug,
  sprintId,
  initialTasks,
  members,
}: {
  areaSlug: string
  sprintId: string
  initialTasks: TaskWithProject[]
  members: AreaMember[]
}) {
  const [, startTransition] = useTransition()
  const [optimistic, applyOptimistic] = useOptimistic(
    initialTasks,
    (state: TaskWithProject[], update: Update): TaskWithProject[] =>
      state.map((t) =>
        t.id === update.taskId ? { ...t, sprint_id: update.sprintId } : t,
      ),
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  )

  const { backlog, sprintTasks } = useMemo(() => {
    const backlog: TaskWithProject[] = []
    const sprintTasks: TaskWithProject[] = []
    for (const task of optimistic) {
      if (task.sprint_id === sprintId) sprintTasks.push(task)
      else if (task.sprint_id == null) backlog.push(task)
    }
    return { backlog, sprintTasks }
  }, [optimistic, sprintId])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const taskId = String(active.id)
    const target = over.data.current?.target as
      | "sprint"
      | "backlog"
      | undefined
    if (!target) return

    const current = optimistic.find((t) => t.id === taskId)
    if (!current) return
    const newSprintId = target === "sprint" ? sprintId : null
    if (current.sprint_id === newSprintId) return

    startTransition(async () => {
      applyOptimistic({ taskId, sprintId: newSprintId })
      try {
        await assignTaskToSprint({ taskId, sprintId: newSprintId, areaSlug })
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Klarte ikke å flytte oppgaven.",
        )
      }
    })
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid gap-3 md:grid-cols-2">
        <PlannerColumn
          target="backlog"
          title="Backlog"
          subtitle="Oppgaver uten sprint."
          tasks={backlog}
          areaSlug={areaSlug}
          members={members}
        />
        <PlannerColumn
          target="sprint"
          title="I sprinten"
          subtitle="Trekk hit for å inkludere."
          tasks={sprintTasks}
          areaSlug={areaSlug}
          members={members}
        />
      </div>
    </DndContext>
  )
}

function PlannerColumn({
  target,
  title,
  subtitle,
  tasks,
  areaSlug,
  members,
}: {
  target: "sprint" | "backlog"
  title: string
  subtitle: string
  tasks: TaskWithProject[]
  areaSlug: string
  members: AreaMember[]
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `planner-${target}`,
    data: { target },
  })

  return (
    <div
      className={cn(
        "flex min-h-[300px] flex-col gap-2 rounded-lg border bg-muted/30 p-3 transition-colors",
        isOver && "bg-muted/60",
      )}
    >
      <div>
        <h4 className="text-sm font-medium">
          {title}{" "}
          <span className="text-muted-foreground">{tasks.length}</span>
        </h4>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div ref={setNodeRef} className="flex-1 space-y-2">
        {tasks.length === 0 ? (
          <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
            Tom — drag oppgaver hit.
          </div>
        ) : (
          <SortableContext
            items={tasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task as unknown as Task}
                areaSlug={areaSlug}
                projectId={task.project_id}
                members={members}
                project={task.project}
              />
            ))}
          </SortableContext>
        )}
      </div>
    </div>
  )
}
