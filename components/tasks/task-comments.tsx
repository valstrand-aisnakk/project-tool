"use client"

import { useActionState, useEffect, useRef } from "react"
import { useFormStatus } from "react-dom"
import { formatDistanceToNow } from "date-fns"
import { nb } from "date-fns/locale"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { initialsFromName } from "@/lib/profile"
import type { Comment } from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"
import {
  addComment,
  deleteComment,
  type CommentState,
} from "@/app/(app)/[areaSlug]/projects/comment-actions"

const initial: CommentState = { error: null, success: false }

export function TaskComments({
  areaSlug,
  projectId,
  taskId,
  comments,
  members,
  currentUserId,
}: {
  areaSlug: string
  projectId: string
  taskId: string
  comments: Comment[]
  members: AreaMember[]
  currentUserId: string
}) {
  const profileMap = new Map(members.map((m) => [m.user_id, m]))
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action] = useActionState(addComment, initial)

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state])

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium">Kommentarer</h2>

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Ingen kommentarer ennå.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => {
            const author = profileMap.get(c.author_id)
            const isOwn = c.author_id === currentUserId
            return (
              <li key={c.id} className="flex items-start gap-3">
                <Avatar className="mt-0.5 h-8 w-8 shrink-0">
                  <AvatarFallback
                    className="text-xs"
                    style={{
                      backgroundColor: author?.color ?? "#3b82f6",
                      color: "#fff",
                    }}
                  >
                    {initialsFromName(author?.display_name ?? "?")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium">
                      {author?.display_name ?? "Ukjent"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(c.created_at), {
                        locale: nb,
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{c.body}</p>
                </div>
                {isOwn ? (
                  <form action={deleteComment}>
                    <input type="hidden" name="commentId" value={c.id} />
                    <input type="hidden" name="taskId" value={taskId} />
                    <input type="hidden" name="areaSlug" value={areaSlug} />
                    <input type="hidden" name="projectId" value={projectId} />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      aria-label="Slett kommentar"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <form ref={formRef} action={action} className="space-y-2">
        <input type="hidden" name="taskId" value={taskId} />
        <input type="hidden" name="areaSlug" value={areaSlug} />
        <input type="hidden" name="projectId" value={projectId} />
        <Textarea
          name="body"
          rows={3}
          required
          maxLength={4000}
          placeholder="Skriv en kommentar…"
        />
        <SubmitButton />
      </form>
    </section>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Sender…" : "Legg til"}
    </Button>
  )
}
