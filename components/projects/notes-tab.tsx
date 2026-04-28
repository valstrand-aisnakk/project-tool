"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { MarkdownEditor } from "@/components/shared/markdown-editor"
import { Button } from "@/components/ui/button"
import {
  updateProjectNotes,
  type NotesState,
} from "@/app/(app)/[areaSlug]/projects/actions"

const initial: NotesState = { error: null, savedAt: null }

export function NotesTab({
  areaSlug,
  projectId,
  initialNotes,
}: {
  areaSlug: string
  projectId: string
  initialNotes: string | null
}) {
  const [state, action] = useActionState(updateProjectNotes, initial)

  useEffect(() => {
    if (state.savedAt) toast.success("Notater lagret.")
    else if (state.error) toast.error(state.error)
  }, [state])

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="areaSlug" value={areaSlug} />
      <input type="hidden" name="id" value={projectId} />
      <MarkdownEditor
        name="notes"
        defaultValue={initialNotes ?? ""}
        height={400}
        placeholder="Overordnet info, planer, lenker, beslutninger…"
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
