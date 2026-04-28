"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  createOrUpdateSprint,
  type SprintFormState,
} from "@/app/(app)/[areaSlug]/sprint/sprint-actions"
import { defaultSprintDates, type Sprint } from "@/lib/sprint"

const initial: SprintFormState = {
  error: null,
  success: false,
  sprintId: null,
}

export function SprintMetaForm({
  areaSlug,
  sprint,
}: {
  areaSlug: string
  sprint: Sprint | null
}) {
  const [state, action] = useActionState(createOrUpdateSprint, initial)
  const defaults = defaultSprintDates()

  useEffect(() => {
    if (state.success) toast.success(sprint ? "Lagret." : "Sprint opprettet.")
    else if (state.error) toast.error(state.error)
  }, [state, sprint])

  return (
    <form action={action} className="space-y-4 rounded-lg border p-5">
      <input type="hidden" name="areaSlug" value={areaSlug} />
      {sprint ? (
        <input type="hidden" name="sprintId" value={sprint.id} />
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="sprint-name">Navn</Label>
        <Input
          id="sprint-name"
          name="name"
          required
          maxLength={100}
          defaultValue={sprint?.name ?? ""}
          placeholder="f.eks. Sprint 1 — Fundament"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="sprint-start">Start</Label>
          <Input
            id="sprint-start"
            name="startDate"
            type="date"
            required
            defaultValue={sprint?.start_date ?? defaults.start}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sprint-end">Slutt</Label>
          <Input
            id="sprint-end"
            name="endDate"
            type="date"
            required
            defaultValue={sprint?.end_date ?? defaults.end}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sprint-goal">Sprint-mål (én setning)</Label>
        <Textarea
          id="sprint-goal"
          name="goal"
          rows={2}
          maxLength={300}
          defaultValue={sprint?.goal ?? ""}
          placeholder="Hva skal vi oppnå denne sprinten?"
        />
      </div>

      <SubmitButton isEdit={!!sprint} />
    </form>
  )
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Lagrer…" : isEdit ? "Lagre endringer" : "Opprett sprint"}
    </Button>
  )
}
