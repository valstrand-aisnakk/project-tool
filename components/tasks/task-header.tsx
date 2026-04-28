"use client"

import { useActionState, useEffect, useState, useTransition } from "react"
import { useFormStatus } from "react-dom"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { StatusPill } from "@/components/shared/status-pill"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  type Task,
  type TaskStatus,
} from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import {
  quickUpdateTaskStatus,
  updateTaskTitle,
  type TaskTitleState,
} from "@/app/(app)/[areaSlug]/projects/task-actions"
import { DeleteTaskDialog } from "./delete-task-dialog"
import { TaskFormDialog } from "./task-form-dialog"

const initialTitleState: TaskTitleState = { error: null, success: false }

export function TaskHeader({
  areaSlug,
  projectId,
  task,
  members,
  backHref,
}: {
  areaSlug: string
  projectId: string
  task: Task
  members: AreaMember[]
  backHref: string
}) {
  const [titleEditing, setTitleEditing] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [, startTransition] = useTransition()

  function handleStatusChange(newStatus: TaskStatus) {
    if (newStatus === task.status) return
    startTransition(async () => {
      const fd = new FormData()
      fd.append("taskId", task.id)
      fd.append("areaSlug", areaSlug)
      fd.append("projectId", projectId)
      fd.append("status", newStatus)
      await quickUpdateTaskStatus(fd)
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {titleEditing ? (
          <TitleEditForm
            taskId={task.id}
            areaSlug={areaSlug}
            projectId={projectId}
            initialValue={task.title}
            onDone={() => setTitleEditing(false)}
          />
        ) : (
          <h1
            className="-mx-1 cursor-text rounded px-1 text-2xl font-semibold hover:bg-muted/40"
            onClick={() => setTitleEditing(true)}
            title="Klikk for å redigere"
          >
            {task.title}
          </h1>
        )}

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer">
              <StatusPill status={task.status} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {TASK_STATUSES.map((s) => (
                <DropdownMenuItem
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className="flex items-center gap-2"
                >
                  <StatusPill status={s} />
                  <span>{TASK_STATUS_LABELS[s]}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Rediger
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteOpen(true)}
            aria-label="Slett oppgave"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {task.description ? (
        <p className="text-sm text-muted-foreground">{task.description}</p>
      ) : null}

      <TaskFormDialog
        mode={{ kind: "edit", areaSlug, projectId, task }}
        members={members}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <DeleteTaskDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        taskId={task.id}
        taskTitle={task.title}
        areaSlug={areaSlug}
        projectId={projectId}
        redirectTo={backHref}
      />
    </div>
  )
}

function TitleEditForm({
  taskId,
  areaSlug,
  projectId,
  initialValue,
  onDone,
}: {
  taskId: string
  areaSlug: string
  projectId: string
  initialValue: string
  onDone: () => void
}) {
  const [state, action] = useActionState(updateTaskTitle, initialTitleState)

  useEffect(() => {
    if (state.success) {
      toast.success("Tittel oppdatert.")
      onDone()
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, onDone])

  return (
    <form action={action} className="flex flex-1 items-center gap-2">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="areaSlug" value={areaSlug} />
      <input type="hidden" name="projectId" value={projectId} />
      <Input
        name="title"
        defaultValue={initialValue}
        required
        maxLength={200}
        autoFocus
        className="h-auto flex-1 px-2 py-1 text-2xl font-semibold"
      />
      <TitleSaveButton />
      <Button type="button" variant="ghost" size="sm" onClick={onDone}>
        Avbryt
      </Button>
    </form>
  )
}

function TitleSaveButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? "Lagrer…" : "Lagre"}
    </Button>
  )
}
