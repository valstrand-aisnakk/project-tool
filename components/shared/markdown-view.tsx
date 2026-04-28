"use client"

import dynamic from "next/dynamic"

const Markdown = dynamic(
  () =>
    import("@uiw/react-md-editor").then((m) => m.default.Markdown ?? m.default),
  { ssr: false },
)

export function MarkdownView({ source }: { source: string }) {
  if (!source.trim()) {
    return (
      <p className="text-sm text-muted-foreground">Ingen notater ennå.</p>
    )
  }
  return (
    <div data-color-mode="light">
      <Markdown source={source} />
    </div>
  )
}
