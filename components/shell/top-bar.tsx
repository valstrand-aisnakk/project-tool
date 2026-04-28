import type { AreaWithRole } from "@/lib/area"

export function TopBar({ currentArea }: { currentArea: AreaWithRole }) {
  return (
    <header className="flex h-12 items-center border-b px-4 md:hidden">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-base" aria-hidden>
          {currentArea.icon ?? "📁"}
        </span>
        <span className="font-medium">{currentArea.name}</span>
      </div>
    </header>
  )
}
