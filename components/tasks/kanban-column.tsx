"use client"

import { useDroppable } from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  KANBAN_COLUMN_LABELS,
  type Task,
  type TaskStatus,
} from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import { cn } from "@/lib/utils"
import { TaskCard } from "./task-card"

export function KanbanColumn({
  status,
  tasks,
  areaSlug,
  projectId,
  members,
  onAddTask,
}: {
  status: TaskStatus
  tasks: Task[]
  areaSlug: string
  projectId: string
  members: AreaMember[]
  onAddTask: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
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
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onAddTask}
          aria-label={`Ny oppgave i ${KANBAN_COLUMN_LABELS[status]}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div ref={setNodeRef} className="flex-1 space-y-2">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              areaSlug={areaSlug}
              projectId={projectId}
              members={members}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
