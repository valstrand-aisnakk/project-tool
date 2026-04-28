"use client"

import { useActionState, useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { inviteMember, type InviteState } from "./actions"

const initialState: InviteState = {
  error: null,
  link: null,
  emailSent: false,
}

export function InviteForm({ areaSlug }: { areaSlug: string }) {
  const [state, action] = useActionState(inviteMember, initialState)
  const [role, setRole] = useState<string>("member")

  useEffect(() => {
    if (state.emailSent) {
      toast.success("Invitasjon sendt på epost.")
    } else if (state.link && !state.error) {
      toast.info("Resend er ikke konfigurert — kopier lenken og send manuelt.")
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state])

  async function copyLink() {
    if (!state.link) return
    try {
      await navigator.clipboard.writeText(state.link)
      toast.success("Lenke kopiert.")
    } catch {
      toast.error("Klarte ikke å kopiere — marker og kopier manuelt.")
    }
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="areaSlug" value={areaSlug} />
      <input type="hidden" name="role" value={role} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <Label htmlFor="email">Epost</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="navn@eksempel.no"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="role">Rolle</Label>
          <Select
            value={role}
            onValueChange={(v) => setRole(v ?? "member")}
          >
            <SelectTrigger id="role" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="member">Medlem</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <SubmitButton />
      </div>
      {state.link ? (
        <div className="space-y-2 rounded-md border bg-muted/30 p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium">Invitasjonslenke</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={copyLink}
              className="h-7 gap-1 px-2"
            >
              <Copy className="h-3.5 w-3.5" />
              Kopier
            </Button>
          </div>
          <code className="block break-all text-xs text-muted-foreground">
            {state.link}
          </code>
        </div>
      ) : null}
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Sender…" : "Inviter"}
    </Button>
  )
}
