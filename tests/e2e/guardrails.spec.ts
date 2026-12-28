import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { projects } from "../../src/data/projects";
import {
  portfolioConnections,
  projectSystems,
} from "../../src/data/project-systems";

const sizes = [
  { name: "desktop-1280x800", width: 1280, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
] as const;

const accessibilityRoutes = [
  {
    name: "home",
    path: "/",
    heading: "Big ideas. Software that gets to the point.",
  },
  {
    name: "project detail",
    path: "/projects/peerovo",
    heading: "Peerovo",
  },
  {
    name: "hire",
    path: "/hire",
    heading: "Senior engineering for ambitious products.",
  },
  {
    name: "not-found",
    path: "/guardrail-page-that-does-not-exist",
    heading: "Looks like this page wandered off.",
    status: 404,
  },
] as const;
const colorSchemes = [
  { name: "light", colorScheme: "light" },
  { name: "dark", colorScheme: "dark" },
] as const;

async function prepareScreenshot(page: Page) {
  const revealable = await page.locator("[data-reveal]").all();

  for (const element of revealable) {
    await element.scrollIntoViewIfNeeded();
    await expect(element).toHaveAttribute("data-visible", "true");
  }

  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  for (const element of revealable) {
    await expect(element).toHaveCSS("opacity", "1");
  }
  await page.locator("img").evaluateAll((images) => {
    images.forEach((image) => {
      if (image instanceof HTMLImageElement) {
        image.loading = "eager";
      }
    });
  });
  await page.waitForFunction(() =>
    Array.from(document.images).every(
      (image) => image.complete && image.naturalWidth > 0,
    ),
  );
}

for (const route of accessibilityRoutes) {
  test(`${route.name} page has no WCAG A/AA violations in either theme`, async ({
    page,
  }) => {
    for (const theme of colorSchemes) {
      await page.emulateMedia({
        colorScheme: theme.colorScheme,
        reducedMotion: "reduce",
      });
      const response = await page.goto(route.path);
      await expect(
        page.getByRole("heading", { level: 1, name: route.heading }),
      ).toBeVisible();

      if ("status" in route) {
        expect(response?.status()).toBe(route.status);
      }

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        results.violations,
        `${route.name} page in ${theme.name} theme`,
      ).toEqual([]);
    }
  });
}

test("home page matches the reviewed desktop and mobile layouts", async ({
  page,
}) => {
  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    await expect(page.locator("main").first()).toBeVisible();
    await prepareScreenshot(page);
    await expect(page).toHaveScreenshot(`home-${size.name}.png`, {
      fullPage: true,
      animations: "disabled",
      caret: "hide",
    });
  }
});

test("project detail and not-found pages match reviewed desktop and mobile layouts", async ({
  page,
}) => {
  const routes = [
    { name: "project-detail", path: "/projects/peerovo" },
    {
      name: "not-found",
      path: "/guardrail-page-that-does-not-exist",
    },
  ] as const;

  for (const route of routes) {
    for (const size of sizes) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto(route.path);
      await expect(page.locator("main").first()).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await prepareScreenshot(page);
      await expect(page).toHaveScreenshot(`${route.name}-${size.name}.png`, {
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
    }
  }
});

test("every project shows its system connections and provides Markdown and PDF downloads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const map = page.locator("#systems-map");
  const graph = map.locator('svg[data-graph="portfolio-mobile"]');
  await expect(graph).toHaveCount(1);
  await expect(graph).toBeVisible();
  await expect(map.locator('svg[data-graph="portfolio-desktop"]')).toBeHidden();
  await expect(map.locator("[data-map-frame]")).toHaveCSS("overflow", "clip");
  await expect(map.locator("[data-graph-container]")).toHaveCSS(
    "overflow",
    "hidden",
  );
  const pageWidth = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(pageWidth.content).toBe(pageWidth.viewport);
  const graphWidth = await map
    .locator("[data-graph-container]")
    .evaluate((element) => ({
      content: element.scrollWidth,
      viewport: element.clientWidth,
    }));
  expect(graphWidth.content).toBe(graphWidth.viewport);
  for (const diagram of [
    graph,
    map.locator('svg[data-graph="portfolio-desktop"]'),
  ]) {
    await expect(diagram.locator("[data-project-node]")).toHaveCount(9);
    await expect(
      diagram.locator('[data-graph-group="Upstream providers"]'),
    ).toHaveCount(1);
    await expect(
      diagram.locator('[data-graph-group="Shared services"]'),
    ).toHaveCount(1);
    await expect(
      diagram.locator('[data-graph-group="Products using them"]'),
    ).toHaveCount(1);
    const geometry = await diagram
      .locator("[data-edge-kind]")
      .evaluateAll((edges) => {
        const svg = edges[0]?.closest("svg");
        const nodes = Array.from(
          svg?.querySelectorAll<SVGGElement>("[data-project-node]") ?? [],
        ).map((node) => {
          const rect = node.querySelector("rect");
          return {
            slug: node.getAttribute("data-project-node"),
            x: Number(rect?.getAttribute("x")),
            y: Number(rect?.getAttribute("y")),
            width: Number(rect?.getAttribute("width")),
            height: Number(rect?.getAttribute("height")),
          };
        });
        const paths = edges.map((edge) => {
          const values =
            edge
              .getAttribute("d")
              ?.match(/-?\d+(?:\.\d+)?/g)
              ?.map(Number) ?? [];
          const points = Array.from({ length: values.length / 2 }, (_, index) =>
            values.slice(index * 2, index * 2 + 2),
          );
          const sourceSlug = edge.getAttribute("data-edge-from");
          const targetSlug = edge.getAttribute("data-edge-to");
          const target = nodes.find(({ slug }) => slug === targetSlug);
          const end = points.at(-1);
          const previous = points.at(-2);
          const endpoint = Boolean(
            target &&
            end &&
            previous &&
            ((end[0] === target.x &&
              end[1] >= target.y &&
              end[1] <= target.y + target.height &&
              previous[0] < end[0] &&
              previous[1] === end[1]) ||
              (end[0] === target.x + target.width &&
                end[1] >= target.y &&
                end[1] <= target.y + target.height &&
                previous[0] > end[0] &&
                previous[1] === end[1]) ||
              (end[1] === target.y &&
                end[0] >= target.x &&
                end[0] <= target.x + target.width &&
                previous[1] < end[1] &&
                previous[0] === end[0]) ||
              (end[1] === target.y + target.height &&
                end[0] >= target.x &&
                end[0] <= target.x + target.width &&
                previous[1] > end[1] &&
                previous[0] === end[0])),
          );
          const orthogonal = points.slice(1).every((point, index) => {
            const before = points[index];
            return point[0] === before[0] || point[1] === before[1];
          });
          const blocked = points.slice(1).some((point, index) => {
            const before = points[index];
            return nodes.some((node) => {
              if (node.slug === sourceSlug || node.slug === targetSlug)
                return false;
              if (point[0] === before[0]) {
                return (
                  point[0] > node.x &&
                  point[0] < node.x + node.width &&
                  Math.max(point[1], before[1]) > node.y &&
                  Math.min(point[1], before[1]) < node.y + node.height
                );
              }
              return (
                point[1] > node.y &&
                point[1] < node.y + node.height &&
                Math.max(point[0], before[0]) > node.x &&
                Math.min(point[0], before[0]) < node.x + node.width
              );
            });
          });
          const color = getComputedStyle(edge).stroke;
          const segments = points.slice(1).map((point, index) => {
            const before = points[index];
            return point[0] === before[0]
              ? {
                  axis: "v",
                  fixed: point[0],
                  start: Math.min(point[1], before[1]),
                  end: Math.max(point[1], before[1]),
                  color,
                }
              : {
                  axis: "h",
                  fixed: point[1],
                  start: Math.min(point[0], before[0]),
                  end: Math.max(point[0], before[0]),
                  color,
                };
          });
          return {
            sourceSlug,
            targetSlug,
            points,
            endpoint,
            orthogonal,
            blocked,
            segments,
          };
        });
        const colorOverlaps = paths.flatMap((path, index) =>
          paths
            .slice(index + 1)
            .flatMap((other) =>
              path.segments.flatMap((segment) =>
                other.segments
                  .filter(
                    (otherSegment) =>
                      segment.color !== otherSegment.color &&
                      segment.axis === otherSegment.axis &&
                      segment.fixed === otherSegment.fixed &&
                      Math.min(segment.end, otherSegment.end) >
                        Math.max(segment.start, otherSegment.start),
                  )
                  .map(
                    () =>
                      `${path.sourceSlug}->${path.targetSlug} overlaps ${other.sourceSlug}->${other.targetSlug}`,
                  ),
              ),
            ),
        );
        return {
          nodes: nodes.map(({ slug }) => slug),
          paths,
          colorOverlaps,
        };
      });
    expect(geometry.nodes).toHaveLength(9);
    expect(new Set(geometry.nodes).size).toBe(9);
    expect(geometry.paths).toHaveLength(12);
    expect(geometry.paths.every(({ endpoint }) => endpoint)).toBe(true);
    expect(
      geometry.paths.filter(({ orthogonal }) => !orthogonal),
      JSON.stringify(geometry.paths.filter(({ orthogonal }) => !orthogonal)),
    ).toEqual([]);
    expect(geometry.paths.every(({ blocked }) => !blocked)).toBe(true);
    expect(geometry.colorOverlaps).toEqual([]);
    await expect(diagram.locator("[data-edge-visible-label]")).toHaveCount(0);
  }
  await expect(graph.locator('[data-edge-kind="integration"]')).toHaveCount(12);
  await expect(graph.locator('[data-edge-kind="shared-tool"]')).toHaveCount(0);
  const mapProjects = projects.filter((project) => project.slug !== "repnix");
  const projectSlugs = new Set(mapProjects.map((project) => project.slug));
  const mapEdges = await graph
    .locator("[data-edge-kind]")
    .evaluateAll((edges) =>
      edges.map((edge) => ({
        kind: edge.getAttribute("data-edge-kind"),
        from: edge.getAttribute("data-edge-from"),
        to: edge.getAttribute("data-edge-to"),
        label: edge.getAttribute("data-edge-label"),
        provider: edge.getAttribute("data-edge-provider"),
        dashed: getComputedStyle(edge).strokeDasharray !== "none",
        color: getComputedStyle(edge).stroke,
      })),
    );
  const expectedMapEdges = portfolioConnections.flatMap((connection) => {
    if (
      connection.kind !== "integration" ||
      !connection.fromSlug ||
      !connection.toSlug ||
      connection.fromSlug === "repnix" ||
      connection.toSlug === "repnix" ||
      !projectSlugs.has(connection.fromSlug) ||
      !projectSlugs.has(connection.toSlug)
    ) {
      return [];
    }

    return [
      {
        kind: connection.kind,
        from:
          connection.kind === "integration"
            ? connection.toSlug
            : connection.fromSlug,
        to:
          connection.kind === "integration"
            ? connection.fromSlug
            : connection.toSlug,
        label: connection.label,
        provider:
          connection.kind === "integration"
            ? connection.toSlug
            : connection.fromSlug,
        dashed: false,
      },
    ];
  });
  expect(mapEdges.map(({ color: _color, ...edge }) => edge)).toEqual(
    expectedMapEdges,
  );
  const colorByProvider = new Map<string, string>();
  for (const edge of mapEdges) {
    const provider = edge.provider;
    expect(provider).not.toBeNull();
    const previousColor = colorByProvider.get(provider as string);
    if (previousColor) expect(edge.color).toBe(previousColor);
    else colorByProvider.set(provider as string, edge.color);
  }
  expect(new Set(colorByProvider.values()).size).toBe(colorByProvider.size);
  expect(colorByProvider.size).toBe(4);
  await expect(map.getByText("System Concepts", { exact: false })).toHaveCount(
    0,
  );
  await expect(map.getByText("Portfolio site", { exact: false })).toHaveCount(
    0,
  );
  await expect(map.getByText("TypeScript", { exact: true })).toHaveCount(0);
  await expect(map.getByText("WebRTC", { exact: true })).toHaveCount(0);
  await expect(
    map.getByText("Product integration", { exact: true }),
  ).toHaveCount(0);
  await expect(map.getByText("RepNix", { exact: true })).toHaveCount(0);
  const nodeSlugs = await graph
    .locator("[data-project-node]")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-project-node")),
    );
  expect(nodeSlugs).toHaveLength(mapProjects.length);
  expect(new Set(nodeSlugs).size).toBe(mapProjects.length);
  for (const slug of nodeSlugs) {
    expect(mapProjects.some((project) => project.slug === slug)).toBe(true);
  }
  await expect(
    map
      .getByRole("list", { name: "Connections in this diagram" })
      .locator("li"),
  ).toHaveCount(12);
  for (const project of mapProjects) {
    await expect(
      map.getByRole("link", { name: project.name }).first(),
    ).toBeVisible();
  }
  const firstProjectLink = graph.locator("[data-project-node]").first();
  await firstProjectLink.focus();
  await expect(firstProjectLink).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(graph.locator("[data-project-node]").nth(1)).toBeFocused();

  for (const project of mapProjects) {
    const system = projectSystems[project.slug];
    expect(system, `${project.slug} system data`).toBeDefined();
    await page.goto(`/projects/${project.slug}`);
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: `How ${project.name} fits together`,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Connections", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Download PDF" }),
    ).toHaveAttribute("href", `/projects/${project.slug}/summary.pdf`);
    await expect(
      page.getByRole("link", { name: "Download Markdown" }),
    ).toHaveAttribute("href", `/projects/${project.slug}/summary.md`);

    const markdownResponse = await page.request.get(
      `/projects/${project.slug}/summary.md`,
    );
    expect(markdownResponse.ok()).toBe(true);
    expect(markdownResponse.headers()["content-disposition"]).toContain(
      `${project.slug}-summary.md`,
    );
    expect(await markdownResponse.text()).toContain("## Components");

    const pdfResponse = await page.request.get(
      `/projects/${project.slug}/summary.pdf`,
    );
    expect(pdfResponse.ok()).toBe(true);
    expect(pdfResponse.headers()["content-type"]).toContain("application/pdf");
    expect(pdfResponse.headers()["content-disposition"]).toContain(
      `${project.slug}-summary.pdf`,
    );
    const pdf = await pdfResponse.body();
    expect(pdf.subarray(0, 8).toString()).toBe("%PDF-1.4");
    expect(pdf.toString("latin1")).toContain("/Count 1");
    expect(pdf.toString("latin1")).toContain(project.name);
  }
});
