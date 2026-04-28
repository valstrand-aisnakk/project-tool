export function PlaceholderTab({
  title,
  phase,
}: {
  title: string
  phase: string
}) {
  return (
    <div className="rounded-md border bg-muted/30 p-6 text-sm text-muted-foreground">
      <p className="font-medium text-foreground">{title}</p>
      <p className="mt-1">Kommer i {phase}.</p>
    </div>
  )
}
