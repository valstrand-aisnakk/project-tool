import Link from "next/link"
import { NewAreaForm } from "./form"

export default function NewAreaPage() {
  return (
    <main className="mx-auto max-w-md space-y-6 p-8">
      <div>
        <Link
          href="/areas"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Tilbake
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Nytt område</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hver bruker kan ha flere områder (privat, jobb, osv.). All data er
          isolert per område.
        </p>
      </div>
      <NewAreaForm />
    </main>
  )
}
