"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  endSprint,
  saveRetroDraft,
  type RetroState,
} from "@/app/(app)/[areaSlug]/sprint/sprint-actions"
import type { Sprint } from "@/lib/sprint"

const initial: RetroState = { error: null, success: false }

export function RetroForm({
  areaSlug,
  sprint,
}: {
  areaSlug: string
  sprint: Sprint
}) {
  const [wentWell, setWentWell] = useState(sprint.retro_what_went_well ?? "")
  const [didnt, setDidnt] = useState(sprint.retro_what_didnt ?? "")
  const [nextTime, setNextTime] = useState(sprint.retro_next_time ?? "")

  const [draftState, draftAction] = useActionState(saveRetroDraft, initial)
  const [endState, endAction] = useActionState(endSprint, initial)

  useEffect(() => {
    if (draftState.success) toast.success("Retro lagret.")
    else if (draftState.error) toast.error(draftState.error)
  }, [draftState])

  useEffect(() => {
    if (endState.error) toast.error(endState.error)
  }, [endState])

  return (
    <div className="space-y-4">
      <form action={draftAction} className="space-y-4 rounded-lg border p-5">
        <input type="hidden" name="areaSlug" value={areaSlug} />
        <input type="hidden" name="sprintId" value={sprint.id} />
        <input type="hidden" name="wentWell" value={wentWell} />
        <input type="hidden" name="didnt" value={didnt} />
        <input type="hidden" name="nextTime" value={nextTime} />

        <div className="space-y-2">
          <Label htmlFor="retro-went-well">Hva gikk bra</Label>
          <Textarea
            id="retro-went-well"
            value={wentWell}
            onChange={(e) => setWentWell(e.target.value)}
            rows={4}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="retro-didnt">Hva gikk ikke</Label>
          <Textarea
            id="retro-didnt"
            value={didnt}
            onChange={(e) => setDidnt(e.target.value)}
            rows={4}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="retro-next">Til neste gang</Label>
          <Textarea
            id="retro-next"
            value={nextTime}
            onChange={(e) => setNextTime(e.target.value)}
            rows={4}
          />
        </div>

        <SaveDraftButton />
      </form>

      <form
        action={endAction}
        className="rounded-lg border border-amber-300 bg-amber-50 p-5 dark:border-amber-900/60 dark:bg-amber-950/30"
      >
        <input type="hidden" name="areaSlug" value={areaSlug} />
        <input type="hidden" name="sprintId" value={sprint.id} />
        <input type="hidden" name="wentWell" value={wentWell} />
        <input type="hidden" name="didnt" value={didnt} />
        <input type="hidden" name="nextTime" value={nextTime} />
        <p className="text-sm">
          Avslutter sprinten og lagrer retro-feltene over. Oppgaver som ikke er{" "}
          <strong>Ferdig</strong> flyttes tilbake til backlog.
        </p>
        <div className="mt-3">
          <EndSprintButton />
        </div>
      </form>
    </div>
  )
}

function SaveDraftButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="outline" disabled={pending}>
      {pending ? "Lagrer…" : "Lagre retro"}
    </Button>
  )
}

function EndSprintButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="destructive" disabled={pending}>
      {pending ? "Avslutter…" : "Avslutt sprint"}
    </Button>
  )
}
