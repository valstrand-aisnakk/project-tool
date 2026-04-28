import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { NotesTab } from "@/components/projects/notes-tab"
import { PlaceholderTab } from "@/components/projects/placeholder-tab"
import { ProjectActionsMenu } from "@/components/projects/project-actions-menu"
import { StatusPill } from "@/components/shared/status-pill"
import { KanbanBoard } from "@/components/tasks/kanban-board"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { requireAreaMembership } from "@/lib/area"
import { requireProject, requireSubProject } from "@/lib/project-server"
import { getAreaMembers, getTasksForProject } from "@/lib/task-server"

export default async function SubProjectPage({
  params,
}: {
  params: Promise<{ areaSlug: string; id: string; subId: string }>
}) {
  const { areaSlug, id, subId } = await params
  const area = await requireAreaMembership(areaSlug)
  const parent = await requireProject(id, area.id, 0)
  const subProject = await requireSubProject(subId, id, area.id)
  const [tasks, members] = await Promise.all([
    getTasksForProject(subProject.id),
    getAreaMembers(area.id),
  ])

  return (
    <div className="space-y-6 p-6 md:p-8">
      <nav
        aria-label="Brødsmuler"
        className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
      >
        <Link href={`/${areaSlug}`} className="hover:text-foreground">
          {area.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          href={`/${areaSlug}/projects/${parent.id}`}
          className="hover:text-foreground"
        >
          {parent.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{subProject.name}</span>
      </nav>

      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden>
              {subProject.icon ?? "📂"}
            </span>
            <h1 className="text-2xl font-semibold">{subProject.name}</h1>
            <StatusPill status={subProject.status} />
          </div>
          {subProject.description ? (
            <p className="text-sm text-muted-foreground">
              {subProject.description}
            </p>
          ) : null}
        </div>
        <ProjectActionsMenu
          areaSlug={areaSlug}
          project={subProject}
          redirectAfterDelete={`/${areaSlug}/projects/${parent.id}`}
        />
      </header>

      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">
            Oppgaver
            {tasks.length > 0 ? (
              <span className="ml-1.5 text-xs text-muted-foreground">
                {tasks.length}
              </span>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="files">Filer</TabsTrigger>
          <TabsTrigger value="photos">Bilder</TabsTrigger>
          <TabsTrigger value="budget">Budsjett</TabsTrigger>
          <TabsTrigger value="notes">Notater</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-6">
          <KanbanBoard
            areaSlug={areaSlug}
            projectId={subProject.id}
            members={members}
            tasks={tasks}
          />
        </TabsContent>
        <TabsContent value="files" className="mt-6">
          <PlaceholderTab title="Filer" phase="fase 6" />
        </TabsContent>
        <TabsContent value="photos" className="mt-6">
          <PlaceholderTab title="Bilder" phase="fase 6" />
        </TabsContent>
        <TabsContent value="budget" className="mt-6">
          <PlaceholderTab title="Budsjett" phase="fase 8" />
        </TabsContent>
        <TabsContent value="notes" className="mt-6">
          <NotesTab
            areaSlug={areaSlug}
            projectId={subProject.id}
            initialNotes={subProject.notes}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
