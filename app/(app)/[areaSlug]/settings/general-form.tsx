"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AreaWithRole } from "@/lib/area"
import { slugify } from "@/lib/slug"
import { updateArea, type UpdateAreaState } from "./actions"

const PRESET_ICONS = [
  "🏡",
  "🏗️",
  "🌲",
  "🏢",
  "🛠️",
  "🎨",
  "⚡",
  "🚗",
  "🌊",
  "⛰️",
  "📦",
  "✏️",
]

const initialState: UpdateAreaState = { error: null, success: false }

export function GeneralSettingsForm({
  area,
  canEdit,
}: {
  area: AreaWithRole
  canEdit: boolean
}) {
  const [state, action] = useActionState(updateArea, initialState)
  const [name, setName] = useState(area.name)
  const [icon, setIcon] = useState(area.icon ?? "🏡")
  const [slug, setSlug] = useState(area.slug)

  useEffect(() => {
    if (state.success) toast.success("Lagret.")
    else if (state.error) toast.error(state.error)
  }, [state])

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="currentSlug" value={area.slug} />

      <div className="space-y-2">
        <Label htmlFor="name">Navn</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!canEdit}
        />
      </div>

      <div className="space-y-2">
        <Label>Ikon</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ICONS.map((preset) => (
            <button
              type="button"
              key={preset}
              onClick={() => setIcon(preset)}
              disabled={!canEdit}
              aria-pressed={icon === preset}
              className={`flex h-10 w-10 items-center justify-center rounded-md border text-xl transition-colors ${
                icon === preset
                  ? "border-primary bg-accent"
                  : "border-input hover:bg-muted"
              } disabled:opacity-50`}
            >
              {preset}
            </button>
          ))}
        </div>
        <Input
          name="icon"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          maxLength={4}
          disabled={!canEdit}
          className="max-w-[160px]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">URL-slug</Label>
        <Input
          id="slug"
          name="slug"
          value={slug}
          onChange={(e) => setSlug(slugify(e.target.value))}
          disabled={!canEdit}
        />
        <p className="text-xs text-muted-foreground">/{slug || "…"}</p>
      </div>

      {canEdit ? <SubmitButton /> : (
        <p className="text-sm text-muted-foreground">
          Kun owner kan endre områdeinnstillinger.
        </p>
      )}
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Lagrer…" : "Lagre"}
    </Button>
  )
}
