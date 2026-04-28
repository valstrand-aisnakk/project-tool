"use client"

import { useState } from "react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { deleteProject } from "@/app/(app)/[areaSlug]/projects/actions"

export function DeleteProjectDialog({
  open,
  onOpenChange,
  areaSlug,
  projectId,
  projectName,
  redirectTo,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  areaSlug: string
  projectId: string
  projectName: string
  redirectTo?: string
}) {
  const [confirm, setConfirm] = useState("")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Slett prosjekt</DialogTitle>
          <DialogDescription>
            Sletter <span className="font-medium">{projectName}</span> og alt
            innholdet (delprosjekter, oppgaver, filer, bilder, budsjett). Kan
            ikke angres.
          </DialogDescription>
        </DialogHeader>
        <form action={deleteProject} className="space-y-4">
          <input type="hidden" name="areaSlug" value={areaSlug} />
          <input type="hidden" name="id" value={projectId} />
          {redirectTo ? (
            <input type="hidden" name="redirectTo" value={redirectTo} />
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="confirm-name">
              Skriv <span className="font-mono">{projectName}</span> for å
              bekrefte
            </Label>
            <Input
              id="confirm-name"
              autoComplete="off"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setConfirm("")
                onOpenChange(false)
              }}
            >
              Avbryt
            </Button>
            <DeleteButton disabled={confirm !== projectName} />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="destructive" disabled={disabled || pending}>
      {pending ? "Sletter…" : "Slett"}
    </Button>
  )
}
