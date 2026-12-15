import type { Project, ProjectSystem } from "@/data/projects";

export function projectSummaryMarkdown(
  project: Project,
  system: ProjectSystem,
) {
  const blocks = system.blocks
    .map(
      (block) =>
        `### ${block.name}\n\n${block.description}\n\n**Uses:** ${block.technologies.join(", ")}`,
    )
    .join("\n\n");
  const flows = system.flows
    .map((flow) => {
      const from =
        system.blocks.find((block) => block.id === flow.from)?.name ??
        flow.from;
      const to =
        system.blocks.find((block) => block.id === flow.to)?.name ?? flow.to;
      return `- **${from} → ${to}:** ${flow.label}`;
    })
    .join("\n");

  return [
    `# ${project.name}`,
    `**${project.category}**`,
    "",
    project.summary,
    "",
    project.description,
    "",
    "## How the system fits together",
    "",
    system.overview,
    "",
    "## Components",
    "",
    blocks,
    "",
    "## Connections",
    "",
    flows,
    "",
    "## Project links",
    "",
    `- [Source code](${project.repositoryUrl})`,
    ...(project.liveUrl ? [`- [Live project](${project.liveUrl})`] : []),
    ...(project.resourceUrl && project.resourceLabel
      ? [`- [${project.resourceLabel}](${project.resourceUrl})`]
      : []),
  ].join("\n");
}

function asciiText(value: string) {
  return value
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/→/g, "->")
    .replace(/•/g, "*")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "");
}

function escapePdfText(value: string) {
  return asciiText(value).replace(/([\\()])/g, "\\$1");
}

function wrapText(value: string, maxCharacters: number) {
  const words = asciiText(value).split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    if (line && `${line} ${word}`.length > maxCharacters) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  if (line) lines.push(line);
  return lines;
}

export function projectSummaryPdf(project: Project, system: ProjectSystem) {
  const commands: string[] = [];
  let y = 748;
  const x = 44;

  const addText = (value: string, size = 9, color = "0.16 0.15 0.2") => {
    commands.push(
      `BT /F1 ${size} Tf ${color} rg ${x} ${y} Td (${escapePdfText(value)}) Tj ET`,
    );
  };
  const addWrapped = (
    value: string,
    size = 9,
    maxCharacters = 94,
    lineHeight = 12,
  ) => {
    for (const line of wrapText(value, maxCharacters)) {
      addText(line, size);
      y -= lineHeight;
    }
  };
  const addSection = (label: string) => {
    y -= 8;
    commands.push(`0.72 0.69 0.79 RG 0.8 w ${x} ${y - 3} m 568 ${y - 3} l S`);
    y -= 13;
    addText(label.toUpperCase(), 8, "0.34 0.25 0.55");
    y -= 14;
  };

  addText(asciiText(project.name), 22, "0.17 0.14 0.25");
  y -= 23;
  addText(`${project.category}  |  PROJECT BREAKDOWN`, 8, "0.34 0.25 0.55");
  y -= 17;
  addWrapped(project.summary, 10, 92, 13);
  y -= 2;
  addWrapped(project.description, 8.5, 104, 11);
  y -= 1;

  addSection("How the system fits together");
  addWrapped(system.overview, 8.5, 104, 11);

  addSection("Components and what they use");
  for (const [index, block] of system.blocks.entries()) {
    addText(`${index + 1}. ${block.name}`, 9.5, "0.17 0.14 0.25");
    y -= 12;
    addWrapped(block.description, 8, 106, 10);
    addWrapped(`Uses: ${block.technologies.join(", ")}`, 7.6, 106, 10);
    y -= 2;
  }

  addSection("Connections");
  for (const flow of system.flows) {
    const from =
      system.blocks.find((block) => block.id === flow.from)?.name ?? flow.from;
    const to =
      system.blocks.find((block) => block.id === flow.to)?.name ?? flow.to;
    addWrapped(`${from} -> ${to}: ${flow.label}`, 7.8, 106, 10);
  }

  addSection("Project links");
  addWrapped(`Source: ${project.repositoryUrl}`, 7.5, 106, 9);
  if (project.liveUrl) addWrapped(`Live: ${project.liveUrl}`, 7.5, 106, 9);
  if (project.resourceUrl && project.resourceLabel) {
    addWrapped(`${project.resourceLabel}: ${project.resourceUrl}`, 7.5, 106, 9);
  }

  if (y < 28) {
    throw new Error(
      `Project summary for ${project.slug} does not fit on one page.`,
    );
  }

  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
