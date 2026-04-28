"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import {
  createTask,
  updateTask,
  type TaskFormState,
} from "@/app/(app)/[areaSlug]/projects/task-actions"

const initial: TaskFormState = { error: null, success: false, taskId: null }

export type TaskDialogMode =
  | {
      kind: "create"
      areaSlug: string
      projectId: string
      defaultStatus?: TaskStatus
    }
  | {
      kind: "edit"
      areaSlug: string
      projectId: string
      task: Task
    }

export function TaskFormDialog({
  mode,
  members,
  open,
  onOpenChange,
}: {
  mode: TaskDialogMode
  members: AreaMember[]
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isEdit = mode.kind === "edit"
  const action = isEdit ? updateTask : createTask
  const [state, formAction] = useActionState(action, initial)

  const baseStatus: TaskStatus = isEdit
    ? mode.task.status
    : (mode.defaultStatus ?? "planned")
  const basePriority: TaskPriority = isEdit
    ? (mode.task.priority ?? "normal")
    : "normal"
  const baseAssignee = isEdit ? (mode.task.assigned_to ?? "") : ""

  const [status, setStatus] = useState<TaskStatus>(baseStatus)
  const [priority, setPriority] = useState<TaskPriority>(basePriority)
  const [assignee, setAssignee] = useState<string>(baseAssignee)

  useEffect(() => {
    if (state.success) {
      toast.success(isEdit ? "Lagret." : "Oppgave opprettet.")
      onOpenChange(false)
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, isEdit, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Rediger oppgave" : "Ny oppgave"}
          </DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="areaSlug" value={mode.areaSlug} />
          <input type="hidden" name="projectId" value={mode.projectId} />
          {isEdit ? (
            <input type="hidden" name="id" value={mode.task.id} />
          ) : null}
          <input type="hidden" name="status" value={status} />
          <input type="hidden" name="priority" value={priority} />
          <input type="hidden" name="assignedTo" value={assignee} />

          <div className="space-y-2">
            <Label htmlFor="task-title">Tittel</Label>
            <Input
              id="task-title"
              name="title"
              required
              maxLength={200}
              defaultValue={isEdit ? mode.task.title : ""}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-description">Beskrivelse</Label>
            <Textarea
              id="task-description"
              name="description"
              rows={2}
              maxLength={500}
              defaultValue={isEdit ? (mode.task.description ?? "") : ""}
              placeholder="Kort beskrivelse — research og notater går i Notater-feltet etter oppretting."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="task-status">Status</Label>
              <Select
                value={status}
                onValueChange={(v) =>
                  setStatus((v ?? "planned") as TaskStatus)
                }
              >
                <SelectTrigger id="task-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {TASK_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-priority">Prioritet</Label>
              <Select
                value={priority}
                onValueChange={(v) =>
                  setPriority((v ?? "normal") as TaskPriority)
                }
              >
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {TASK_PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-assignee">Tildelt</Label>
            <Select
              value={assignee || "__none__"}
              onValueChange={(v) =>
                setAssignee(v === "__none__" || v == null ? "" : v)
              }
            >
              <SelectTrigger id="task-assignee">
                <SelectValue placeholder="Ingen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Ingen</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.user_id} value={m.user_id}>
                    {m.display_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="task-due-date">Frist</Label>
              <Input
                id="task-due-date"
                name="dueDate"
                type="date"
                defaultValue={isEdit ? (mode.task.due_date ?? "") : ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-estimated">Estimerte timer</Label>
              <Input
                id="task-estimated"
                name="estimatedHours"
                type="number"
                step="0.5"
                min="0"
                defaultValue={
                  isEdit ? (mode.task.estimated_hours?.toString() ?? "") : ""
                }
                placeholder="0"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Avbryt
            </Button>
            <SubmitButton isEdit={isEdit} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Lagrer…" : isEdit ? "Lagre" : "Opprett"}
    </Button>
  )
}
