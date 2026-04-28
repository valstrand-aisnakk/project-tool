"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { initialsFromName } from "@/lib/profile"
import type { Task } from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import { cn } from "@/lib/utils"

export function TaskCard({
  task,
  areaSlug,
  projectId,
  members,
  draggable = true,
  project,
}: {
  task: Task
  areaSlug: string
  projectId: string
  members: AreaMember[]
  draggable?: boolean
  project?: { name: string; icon: string | null } | null
}) {
  const router = useRouter()
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", status: task.status },
    disabled: !draggable,
  })

  const assignee = task.assigned_to
    ? (members.find((m) => m.user_id === task.assigned_to) ?? null)
    : null

  const style = draggable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }
    : undefined

  function handleClick() {
    if (isDragging) return
    router.push(`/${areaSlug}/projects/${projectId}/tasks/${task.id}`)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(draggable ? attributes : {})}
      {...(draggable ? listeners : {})}
      onClick={handleClick}
      className={cn(
        "touch-none rounded-md border bg-card p-3 text-card-foreground shadow-xs transition-colors hover:bg-accent",
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
      )}
    >
      {project ? (
        <p className="mb-1 text-[11px] text-muted-foreground">
          {project.icon ? `${project.icon} ` : ""}
          {project.name}
        </p>
      ) : null}
      <p className="text-sm font-medium leading-tight">{task.title}</p>
      {task.description ? (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {task.description}
        </p>
      ) : null}
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {task.due_date ? (
            <span className="text-xs text-muted-foreground">
              {new Date(task.due_date).toLocaleDateString("nb-NO", {
                day: "numeric",
                month: "short",
              })}
            </span>
          ) : null}
          {task.priority === "high" ? (
            <span className="text-xs font-semibold text-amber-600">↑ Høy</span>
          ) : task.priority === "low" ? (
            <span className="text-xs text-muted-foreground">↓ Lav</span>
          ) : null}
        </div>
        {assignee ? (
          <Avatar className="h-5 w-5">
            <AvatarFallback
              className="text-[10px]"
              style={{ backgroundColor: assignee.color, color: "#fff" }}
            >
              {initialsFromName(assignee.display_name)}
            </AvatarFallback>
          </Avatar>
        ) : null}
      </div>
    </div>
  )
}
