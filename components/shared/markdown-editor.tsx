"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import "@uiw/react-md-editor/markdown-editor.css"

const MDEditor = dynamic(
  () => import("@uiw/react-md-editor").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] animate-pulse rounded-md border bg-muted/30" />
    ),
  },
)

export function MarkdownEditor({
  name,
  defaultValue = "",
  height = 400,
  placeholder,
}: {
  name: string
  defaultValue?: string
  height?: number
  placeholder?: string
}) {
  const [value, setValue] = useState(defaultValue)

  return (
    <div data-color-mode="light" className="markdown-editor-host">
      <input type="hidden" name={name} value={value} />
      <MDEditor
        value={value}
        onChange={(v) => setValue(v ?? "")}
        height={height}
        preview="edit"
        textareaProps={{ placeholder }}
      />
    </div>
  )
}
