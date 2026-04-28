"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { deleteArea } from "../actions"

export function DeleteAreaForm({
  slug,
  areaName,
}: {
  slug: string
  areaName: string
}) {
  const [confirm, setConfirm] = useState("")

  async function handleAction(formData: FormData) {
    const result = await deleteArea(formData)
    if (result?.error) {
      toast.error(result.error)
    }
  }

  return (
    <form action={handleAction} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <div className="space-y-2">
        <Label htmlFor="confirm">
          Skriv <span className="font-mono font-medium">{areaName}</span> for å
          bekrefte
        </Label>
        <Input
          id="confirm"
          name="confirm"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="off"
        />
      </div>
      <SubmitButton disabled={confirm !== areaName} />
    </form>
  )
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      variant="destructive"
      disabled={disabled || pending}
    >
      {pending ? "Sletter…" : "Slett område for godt"}
    </Button>
  )
}
