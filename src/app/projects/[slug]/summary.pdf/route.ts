import { getProject } from "@/data/projects";
import { projectSystems } from "@/data/project-systems";
import { projectSummaryPdf } from "@/data/project-summary";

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

  return new Response(projectSummaryPdf(project, system), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${project.slug}-summary.pdf"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
