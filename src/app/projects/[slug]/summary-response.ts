import { getProject } from "@/data/projects";
import { projectSystems } from "@/data/project-systems";
import {
  projectSummaryMarkdown,
  projectSummaryPdf,
} from "@/data/project-summary";

export type SummaryRouteContext = {
  params: Promise<{ slug: string }>;
};

export async function projectSummaryResponse(
  params: SummaryRouteContext["params"],
  format: "markdown" | "pdf",
) {
  const { slug } = await params;
  const project = getProject(slug);
  const system = projectSystems[slug];

  if (!project || !system) {
    return new Response("Not found", { status: 404 });
  }

  const isPdf = format === "pdf";
  const body = isPdf
    ? projectSummaryPdf(project, system)
    : projectSummaryMarkdown(project, system);

  return new Response(body, {
    headers: {
      "Content-Type": isPdf
        ? "application/pdf"
        : "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${project.slug}-summary.${isPdf ? "pdf" : "md"}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
