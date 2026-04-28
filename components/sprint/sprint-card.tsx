import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import type { Sprint } from "@/lib/sprint"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function SprintCard({
  areaSlug,
  sprint,
}: {
  areaSlug: string
  sprint: Sprint
}) {
  return (
    <Link href={`/${areaSlug}/sprint/${sprint.id}`} className="block">
      <Card className="transition-colors hover:bg-accent">
        <CardContent className="space-y-2 p-5">
          <div>
            <p className="font-medium">{sprint.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatDate(sprint.start_date)} – {formatDate(sprint.end_date)}
            </p>
          </div>
          {sprint.goal ? (
            <p className="line-clamp-2 text-sm text-muted-foreground italic">
              {sprint.goal}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  )
}
