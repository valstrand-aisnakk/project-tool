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
import { moveTask } from "@/app/(app)/[areaSlug]/projects/task-actions"
import type { TaskWithProject } from "@/lib/sprint-server"
import {
  KANBAN_COLUMN_LABELS,
  KANBAN_COLUMNS,
  type Task,
  type TaskStatus,
} from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import { cn } from "@/lib/utils"

type Update = { taskId: string; status: TaskStatus }

export function SprintBoard({
  areaSlug,
  members,
  tasks,
}: {
  areaSlug: string
  members: AreaMember[]
  tasks: TaskWithProject[]
}) {
  const [, startTransition] = useTransition()
  const [optimistic, applyOptimistic] = useOptimistic(
    tasks,
    (state: TaskWithProject[], update: Update): TaskWithProject[] =>
      state.map((t) =>
        t.id === update.taskId ? { ...t, status: update.status } : t,
      ),
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  )

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, TaskWithProject[]> = {
      idea: [],
      planned: [],
      active: [],
      review: [],
      done: [],
      parked: [],
    }
    for (const task of optimistic) grouped[task.status].push(task)
    return grouped
  }, [optimistic])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const taskId = String(active.id)
    const newStatus = over.data.current?.status as TaskStatus | undefined
    const current = optimistic.find((t) => t.id === taskId)
    if (!newStatus || !current || current.status === newStatus) return
    const projectId = current.project_id

    startTransition(async () => {
      applyOptimistic({ taskId, status: newStatus })
      try {
        await moveTask({ taskId, status: newStatus, areaSlug, projectId })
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
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {KANBAN_COLUMNS.map((status) => (
          <SprintBoardColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            areaSlug={areaSlug}
            members={members}
          />
        ))}
      </div>
    </DndContext>
  )
}

function SprintBoardColumn({
  status,
  tasks,
  areaSlug,
  members,
}: {
  status: TaskStatus
  tasks: TaskWithProject[]
  areaSlug: string
  members: AreaMember[]
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `sprint-column-${status}`,
    data: { status },
  })

  return (
    <div
      className={cn(
        "flex min-h-[200px] flex-col gap-2 rounded-lg border bg-muted/30 p-2 transition-colors",
        isOver && "bg-muted/60",
      )}
    >
      <div className="flex items-center justify-between px-1 pt-1">
        <h4 className="text-sm font-medium">
          {KANBAN_COLUMN_LABELS[status]}{" "}
          <span className="text-muted-foreground">{tasks.length}</span>
        </h4>
      </div>
      <div ref={setNodeRef} className="flex-1 space-y-2">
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
      </div>
    </div>
  )
}
