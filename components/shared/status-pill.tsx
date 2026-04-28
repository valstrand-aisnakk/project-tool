import { cn } from "@/lib/utils"

export type StatusValue =
  | "idea"
  | "planned"
  | "active"
  | "review"
  | "done"
  | "parked"

const LABELS: Record<StatusValue, string> = {
  idea: "Idé",
  planned: "Planlagt",
  active: "Aktiv",
  review: "Review",
  done: "Ferdig",
  parked: "Parkert",
}

const CLASSES: Record<StatusValue, string> = {
  idea: "bg-muted text-muted-foreground",
  planned: "bg-secondary text-secondary-foreground",
  active:
    "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
  review: "bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200",
  done: "bg-green-100 text-green-900 dark:bg-green-950/60 dark:text-green-200",
  parked: "bg-muted text-muted-foreground line-through",
}

export function StatusPill({
  status,
  className,
}: {
  status: StatusValue
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        CLASSES[status],
        className,
      )}
    >
      {LABELS[status]}
    </span>
  )
}
