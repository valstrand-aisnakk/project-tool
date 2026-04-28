import { requireAreaMembership } from "@/lib/area"
import { getTopLevelProjects } from "@/lib/project-server"
import { ProjectsPageClient } from "./projects-page-client"

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ areaSlug: string }>
}) {
  const { areaSlug } = await params
  const area = await requireAreaMembership(areaSlug)
  const projects = await getTopLevelProjects(area.id)

  return <ProjectsPageClient areaSlug={areaSlug} projects={projects} />
}
