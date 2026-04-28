import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { initialsFromName } from "@/lib/profile"
import { TASK_PRIORITY_LABELS, type Task } from "@/lib/task"
import type { AreaMember } from "@/lib/task-server"

export function TaskMetaCard({
  task,
  members,
}: {
  task: Task
  members: AreaMember[]
}) {
  const assignee = task.assigned_to
    ? (members.find((m) => m.user_id === task.assigned_to) ?? null)
    : null

  return (
    <Card>
      <CardContent className="space-y-4 p-5 text-sm">
        <Row label="Tildelt">
          {assignee ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback
                  className="text-xs"
                  style={{ backgroundColor: assignee.color, color: "#fff" }}
                >
                  {initialsFromName(assignee.display_name)}
                </AvatarFallback>
              </Avatar>
              <span>{assignee.display_name}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">Ingen</span>
          )}
        </Row>

        <Row label="Prioritet">
          {task.priority ? TASK_PRIORITY_LABELS[task.priority] : "Normal"}
        </Row>

        <Row label="Frist">
          {task.due_date ? (
            new Date(task.due_date).toLocaleDateString("nb-NO", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          ) : (
            <span className="text-muted-foreground">Ingen</span>
          )}
        </Row>

        <Row label="Estimerte timer">
          {task.estimated_hours != null ? (
            `${task.estimated_hours} t`
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </Row>

        {task.completed_at ? (
          <Row label="Fullført">
            {new Date(task.completed_at).toLocaleDateString("nb-NO", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Row>
        ) : null}
      </CardContent>
    </Card>
  )
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  )
}
