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
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  type Project,
  type ProjectStatus,
} from "@/lib/project"
import {
  createProject,
  updateProject,
  type ProjectFormState,
} from "@/app/(app)/[areaSlug]/projects/actions"

const initial: ProjectFormState = { error: null, success: false }

export type ProjectDialogMode =
  | { kind: "create"; areaSlug: string; parentId?: string | null }
  | { kind: "edit"; areaSlug: string; project: Project }

export function ProjectFormDialog({
  mode,
  open,
  onOpenChange,
}: {
  mode: ProjectDialogMode
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isEdit = mode.kind === "edit"
  const action = isEdit ? updateProject : createProject
  const [state, formAction] = useActionState(action, initial)

  const baseStatus: ProjectStatus = isEdit ? mode.project.status : "idea"
  const [status, setStatus] = useState<ProjectStatus>(baseStatus)

  useEffect(() => {
    if (state.success) {
      toast.success(isEdit ? "Lagret." : "Prosjekt opprettet.")
      onOpenChange(false)
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, isEdit, onOpenChange])

  const title = isEdit
    ? "Rediger prosjekt"
    : mode.kind === "create" && mode.parentId
      ? "Nytt delprosjekt"
      : "Nytt prosjekt"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="areaSlug" value={mode.areaSlug} />
          {!isEdit && mode.parentId ? (
            <input type="hidden" name="parentId" value={mode.parentId} />
          ) : null}
          {isEdit ? (
            <input type="hidden" name="id" value={mode.project.id} />
          ) : null}
          <input type="hidden" name="status" value={status} />

          <div className="space-y-2">
            <Label htmlFor="project-name">Navn</Label>
            <Input
              id="project-name"
              name="name"
              required
              maxLength={200}
              defaultValue={isEdit ? mode.project.name : ""}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-description">Kort beskrivelse</Label>
            <Textarea
              id="project-description"
              name="description"
              rows={2}
              maxLength={500}
              defaultValue={isEdit ? (mode.project.description ?? "") : ""}
              placeholder="Valgfri"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="project-icon">Ikon</Label>
              <Input
                id="project-icon"
                name="icon"
                maxLength={4}
                defaultValue={isEdit ? (mode.project.icon ?? "") : ""}
                placeholder="🏗"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-status">Status</Label>
              <Select
                value={status}
                onValueChange={(v) =>
                  setStatus((v ?? "idea") as ProjectStatus)
                }
              >
                <SelectTrigger id="project-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROJECT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {PROJECT_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
