import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { NotesTab } from "@/components/projects/notes-tab"
import { PlaceholderTab } from "@/components/projects/placeholder-tab"
import { ProjectActionsMenu } from "@/components/projects/project-actions-menu"
import { SubProjectsTab } from "@/components/projects/sub-projects-tab"
import { StatusPill } from "@/components/shared/status-pill"
import { KanbanBoard } from "@/components/tasks/kanban-board"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { requireAreaMembership } from "@/lib/area"
import { getSubProjects, requireProject } from "@/lib/project-server"
import { getAreaMembers, getTasksForProject } from "@/lib/task-server"

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ areaSlug: string; id: string }>
}) {
  const { areaSlug, id } = await params
  const area = await requireAreaMembership(areaSlug)
  const project = await requireProject(id, area.id, 0)
  const [subProjects, tasks, members] = await Promise.all([
    getSubProjects(project.id),
    getTasksForProject(project.id),
    getAreaMembers(area.id),
  ])

  return (
    <div className="space-y-6 p-6 md:p-8">
      <Link
        href={`/${areaSlug}/projects`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Prosjekter
      </Link>

      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden>
              {project.icon ?? "📁"}
            </span>
            <h1 className="text-2xl font-semibold">{project.name}</h1>
            <StatusPill status={project.status} />
          </div>
          {project.description ? (
            <p className="text-sm text-muted-foreground">
              {project.description}
            </p>
          ) : null}
        </div>
        <ProjectActionsMenu
          areaSlug={areaSlug}
          project={project}
          redirectAfterDelete={`/${areaSlug}/projects`}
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
          <TabsTrigger value="subprojects">
            Delprosjekter
            {subProjects.length > 0 ? (
              <span className="ml-1.5 text-xs text-muted-foreground">
                {subProjects.length}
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
            projectId={project.id}
            members={members}
            tasks={tasks}
          />
        </TabsContent>
        <TabsContent value="subprojects" className="mt-6">
          <SubProjectsTab
            areaSlug={areaSlug}
            parentId={project.id}
            subProjects={subProjects}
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
            projectId={project.id}
            initialNotes={project.notes}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
