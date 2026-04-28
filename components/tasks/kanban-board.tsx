"use client"

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { Plus } from "lucide-react"
import { useMemo, useOptimistic, useState, useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  KANBAN_COLUMNS,
  type Task,
  type TaskStatus,
} from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import { moveTask } from "@/app/(app)/[areaSlug]/projects/task-actions"
import { KanbanColumn } from "./kanban-column"
import { TaskCard } from "./task-card"
import { TaskFormDialog } from "./task-form-dialog"

type OptimisticUpdate = { taskId: string; status: TaskStatus }

export function KanbanBoard({
  areaSlug,
  projectId,
  members,
  tasks,
}: {
  areaSlug: string
  projectId: string
  members: AreaMember[]
  tasks: Task[]
}) {
  const [, startTransition] = useTransition()
  const [optimisticTasks, applyOptimistic] = useOptimistic(
    tasks,
    (state: Task[], update: OptimisticUpdate): Task[] =>
      state.map((t) =>
        t.id === update.taskId ? { ...t, status: update.status } : t,
      ),
  )

  const [createOpen, setCreateOpen] = useState(false)
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>("planned")

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  )

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      idea: [],
      planned: [],
      active: [],
      review: [],
      done: [],
      parked: [],
    }
    for (const task of optimisticTasks) {
      grouped[task.status].push(task)
    }
    return grouped
  }, [optimisticTasks])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const taskId = String(active.id)
    const newStatus = over.data.current?.status as TaskStatus | undefined
    const currentTask = optimisticTasks.find((t) => t.id === taskId)
    if (!newStatus || !currentTask || currentTask.status === newStatus) return

    startTransition(async () => {
      applyOptimistic({ taskId, status: newStatus })
      try {
        await moveTask({ taskId, status: newStatus, areaSlug, projectId })
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Klarte ikke å flytte oppgaven.",
        )
      }
    })
  }

  function openCreateDialog(defaultStatus: TaskStatus = "planned") {
    setCreateDefaultStatus(defaultStatus)
    setCreateOpen(true)
  }

  const backlog = tasksByStatus.idea
  const parked = tasksByStatus.parked

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {optimisticTasks.length === 0
            ? "Ingen oppgaver ennå."
            : `${optimisticTasks.length} oppgave${optimisticTasks.length === 1 ? "" : "r"}`}
        </p>
        <Button size="sm" onClick={() => openCreateDialog("planned")}>
          <Plus className="h-4 w-4" />
          Ny oppgave
        </Button>
      </div>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {KANBAN_COLUMNS.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasksByStatus[status]}
              areaSlug={areaSlug}
              projectId={projectId}
              members={members}
              onAddTask={() => openCreateDialog(status)}
            />
          ))}
        </div>
      </DndContext>

      {backlog.length > 0 ? (
        <BacklogSection
          title={`Idéer (${backlog.length})`}
          subtitle="Tanker som ikke er klare ennå."
          tasks={backlog}
          areaSlug={areaSlug}
          projectId={projectId}
          members={members}
        />
      ) : null}

      {parked.length > 0 ? (
        <BacklogSection
          title={`Parkerte (${parked.length})`}
          subtitle="Pauset, ikke prioritert."
          tasks={parked}
          areaSlug={areaSlug}
          projectId={projectId}
          members={members}
        />
      ) : null}

      <TaskFormDialog
        mode={{
          kind: "create",
          areaSlug,
          projectId,
          defaultStatus: createDefaultStatus,
        }}
        members={members}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  )
}

function BacklogSection({
  title,
  subtitle,
  tasks,
  areaSlug,
  projectId,
  members,
}: {
  title: string
  subtitle: string
  tasks: Task[]
  areaSlug: string
  projectId: string
  members: AreaMember[]
}) {
  return (
    <section className="space-y-2">
      <div>
        <h4 className="text-sm font-medium">{title}</h4>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            areaSlug={areaSlug}
            projectId={projectId}
            members={members}
            draggable={false}
          />
        ))}
      </div>
    </section>
  )
}
