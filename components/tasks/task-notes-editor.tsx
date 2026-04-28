"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { MarkdownEditor } from "@/components/shared/markdown-editor"
import { Button } from "@/components/ui/button"
import {
  updateTaskNotes,
  type TaskNotesState,
} from "@/app/(app)/[areaSlug]/projects/task-actions"

const initial: TaskNotesState = { error: null, savedAt: null }

export function TaskNotesEditor({
  areaSlug,
  projectId,
  taskId,
  initialNotes,
}: {
  areaSlug: string
  projectId: string
  taskId: string
  initialNotes: string | null
}) {
  const [state, action] = useActionState(updateTaskNotes, initial)

  useEffect(() => {
    if (state.savedAt) toast.success("Notater lagret.")
    else if (state.error) toast.error(state.error)
  }, [state])

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="taskId" value={taskId} />
      <input type="hidden" name="areaSlug" value={areaSlug} />
      <input type="hidden" name="projectId" value={projectId} />
      <h2 className="text-sm font-medium">Notater</h2>
      <MarkdownEditor
        name="notes"
        defaultValue={initialNotes ?? ""}
        height={500}
        placeholder="Research, vurderinger, beslutninger…"
      />
      <SubmitButton />
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Lagrer…" : "Lagre notater"}
    </Button>
  )
}
