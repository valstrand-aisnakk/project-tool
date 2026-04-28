import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { TaskComments } from "@/components/tasks/task-comments"
import { TaskHeader } from "@/components/tasks/task-header"
import { TaskMetaCard } from "@/components/tasks/task-meta-card"
import { TaskNotesEditor } from "@/components/tasks/task-notes-editor"
import { requireAreaMembership } from "@/lib/area"
import { getProject } from "@/lib/project-server"
import { createClient } from "@/lib/supabase/server"
import {
  getAreaMembers,
  getCommentsForTask,
  requireTask,
} from "@/lib/task-server"

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ areaSlug: string; id: string; taskId: string }>
}) {
  const { areaSlug, id, taskId } = await params
  const area = await requireAreaMembership(areaSlug)

  const project = await getProject(id)
  if (!project || project.area_id !== area.id) notFound()

  const task = await requireTask(taskId, project.id)
  const parent = project.parent_id ? await getProject(project.parent_id) : null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const currentUserId = user?.id ?? ""

  const [comments, members] = await Promise.all([
    getCommentsForTask(task.id),
    getAreaMembers(area.id),
  ])

  const projectHref =
    parent && parent.area_id === area.id
      ? `/${areaSlug}/projects/${parent.id}/${project.id}`
      : `/${areaSlug}/projects/${project.id}`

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
        {parent ? (
          <>
            <Link
              href={`/${areaSlug}/projects/${parent.id}`}
              className="hover:text-foreground"
            >
              {parent.name}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link
              href={`/${areaSlug}/projects/${parent.id}/${project.id}`}
              className="hover:text-foreground"
            >
              {project.name}
            </Link>
          </>
        ) : (
          <Link
            href={`/${areaSlug}/projects/${project.id}`}
            className="hover:text-foreground"
          >
            {project.name}
          </Link>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{task.title}</span>
      </nav>

      <TaskHeader
        areaSlug={areaSlug}
        projectId={project.id}
        task={task}
        members={members}
        backHref={projectHref}
      />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-8 md:col-span-2">
          <TaskNotesEditor
            areaSlug={areaSlug}
            projectId={project.id}
            taskId={task.id}
            initialNotes={task.notes}
          />
          <TaskComments
            areaSlug={areaSlug}
            projectId={project.id}
            taskId={task.id}
            comments={comments}
            members={members}
            currentUserId={currentUserId}
          />
        </div>

        <aside className="md:col-span-1">
          <TaskMetaCard task={task} members={members} />
        </aside>
      </div>
    </div>
  )
}
