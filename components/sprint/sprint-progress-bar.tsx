import type { Task } from "@/lib/task"

export function SprintProgressBar({ tasks }: { tasks: Task[] }) {
  const total = tasks.length
  if (total === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Ingen oppgaver i sprinten ennå.
      </p>
    )
  }

  const counts = {
    done: tasks.filter((t) => t.status === "done").length,
    active: tasks.filter((t) => t.status === "active").length,
    review: tasks.filter((t) => t.status === "review").length,
    planned: tasks.filter((t) => t.status === "planned").length,
    other: tasks.filter(
      (t) =>
        t.status !== "done" &&
        t.status !== "active" &&
        t.status !== "review" &&
        t.status !== "planned",
    ).length,
  }

  const segments = [
    { key: "done", value: counts.done, color: "bg-green-500" },
    { key: "active", value: counts.active, color: "bg-amber-400" },
    { key: "review", value: counts.review, color: "bg-blue-500" },
    { key: "planned", value: counts.planned, color: "bg-muted-foreground/30" },
    { key: "other", value: counts.other, color: "bg-muted" },
  ]

  return (
    <div className="space-y-1.5">
      <div className="flex h-2 overflow-hidden rounded-full">
        {segments.map((s) =>
          s.value > 0 ? (
            <div
              key={s.key}
              className={s.color}
              style={{ width: `${(s.value / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        <span className="text-green-700 dark:text-green-400">
          {counts.done} ferdig
        </span>
        {" · "}
        <span className="text-amber-700 dark:text-amber-400">
          {counts.active} aktive
        </span>
        {" · "}
        <span className="text-blue-700 dark:text-blue-400">
          {counts.review} review
        </span>
        {" · "}
        <span>{counts.planned} skal gjøres</span>
      </p>
    </div>
  )
}
