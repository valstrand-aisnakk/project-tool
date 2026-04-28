"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { deleteTask } from "@/app/(app)/[areaSlug]/projects/task-actions"

export function DeleteTaskDialog({
  open,
  onOpenChange,
  taskId,
  taskTitle,
  areaSlug,
  projectId,
  redirectTo,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  taskId: string
  taskTitle: string
  areaSlug: string
  projectId: string
  redirectTo: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Slett oppgave</DialogTitle>
          <DialogDescription>
            Sletter <span className="font-medium">{taskTitle}</span> og alle
            kommentarer. Kan ikke angres.
          </DialogDescription>
        </DialogHeader>
        <form action={deleteTask}>
          <input type="hidden" name="taskId" value={taskId} />
          <input type="hidden" name="areaSlug" value={areaSlug} />
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Avbryt
            </Button>
            <DeleteButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="destructive" disabled={pending}>
      {pending ? "Sletter…" : "Slett"}
    </Button>
  )
}
