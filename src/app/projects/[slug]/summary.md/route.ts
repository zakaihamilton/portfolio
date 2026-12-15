import { getProject } from "@/data/projects";
import { projectSystems } from "@/data/project-systems";
import { projectSummaryMarkdown } from "@/data/project-summary";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = getProject(slug);
  const system = projectSystems[slug];

  if (!project || !system) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(projectSummaryMarkdown(project, system), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${project.slug}-summary.md"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
