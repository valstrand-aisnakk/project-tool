"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"

export function StartSprintButton({
  disabled = false,
}: {
  disabled?: boolean
}) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={disabled || pending}>
      {pending ? "Starter…" : "Start sprint"}
    </Button>
  )
}
