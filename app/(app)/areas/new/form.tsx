"use client"

import { useActionState, useState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { slugify } from "@/lib/slug"
import { createArea, type CreateAreaState } from "./actions"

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

const initialState: CreateAreaState = { error: null }

export function NewAreaForm() {
  const [state, action] = useActionState(createArea, initialState)
  const [name, setName] = useState("")
  const [icon, setIcon] = useState("🏡")
  const [slug, setSlug] = useState("")
  const [slugTouched, setSlugTouched] = useState(false)

  const effectiveSlug = slugTouched ? slug : slugify(name)

  return (
    <form action={action} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Navn</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="f.eks. Vestnes"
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
              aria-pressed={icon === preset}
              className={`flex h-10 w-10 items-center justify-center rounded-md border text-xl transition-colors ${
                icon === preset
                  ? "border-primary bg-accent"
                  : "border-input hover:bg-muted"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <Input
          name="icon"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="…eller lim inn ditt eget"
          maxLength={4}
          className="max-w-[160px]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">URL-slug</Label>
        <Input
          id="slug"
          name="slug"
          value={effectiveSlug}
          onChange={(e) => {
            setSlug(slugify(e.target.value))
            setSlugTouched(true)
          }}
          placeholder="vestnes"
        />
        <p className="text-xs text-muted-foreground">
          Brukes i URL: /{effectiveSlug || "…"}
        </p>
      </div>

      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}

      <SubmitButton />
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Oppretter…" : "Opprett område"}
    </Button>
  )
}
