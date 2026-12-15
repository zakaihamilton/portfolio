import { projects } from "@/data/projects";
import { portfolioConnections } from "@/data/project-systems";
import styles from "./systems-map.module.css";

const projectBySlug = new Map(
  projects.map((project) => [project.slug, project]),
);
const projectSlugs = new Set(projectBySlug.keys());

type GraphEdge = {
  fromSlug: string;
  toSlug: string;
  label: string;
};

const connectedServices = [
  { slug: "perminister", label: "Identity and access" },
  { slug: "nanogres", label: "Database service" },
  { slug: "peerovo", label: "Peer connections" },
  { slug: "visitoring", label: "Website analytics" },
].flatMap(({ slug, label }) => {
  const project = projectBySlug.get(slug);
  if (!project) return [];

  return [
    {
      project,
      label,
      edges: portfolioConnections.flatMap((connection): GraphEdge[] => {
        if (
          connection.kind !== "integration" ||
          connection.toSlug !== slug ||
          !connection.fromSlug ||
          !projectSlugs.has(connection.fromSlug)
        ) {
          return [];
        }

        return [
          {
            fromSlug: slug,
            toSlug: connection.fromSlug,
            label: connection.label,
          },
        ];
      }),
    },
  ];
});

const sharedToolEdges: GraphEdge[] = portfolioConnections.flatMap(
  (connection) => {
    if (
      connection.kind !== "shared-tool" ||
      !connection.fromSlug ||
      !connection.toSlug ||
      !projectSlugs.has(connection.fromSlug) ||
      !projectSlugs.has(connection.toSlug)
    ) {
      return [];
    }

    return [
      {
        fromSlug: connection.fromSlug,
        toSlug: connection.toSlug,
        label: connection.label,
      },
    ];
  },
);

const graphWidth = 980;
const cardWidth = 210;
const cardHeight = 58;
const sourceX = 32;
const targetX = graphWidth - cardWidth - 32;
const targetStep = 88;

function ProjectGraph({
  id,
  title,
  edges,
  kind,
  description,
}: {
  id: string;
  title: string;
  edges: GraphEdge[];
  kind: "integration" | "shared-tool";
  description: string;
}) {
  const targetCount = edges.length;
  const graphHeight = Math.max(166, 68 + (targetCount - 1) * targetStep + 58);
  const firstTargetY = (graphHeight - (targetCount - 1) * targetStep) / 2;
  const sourceY = graphHeight / 2;
  const sourceSlug = edges[0]?.fromSlug;
  const sourceProject = sourceSlug ? projectBySlug.get(sourceSlug) : undefined;
  const markerId = `${id}-arrow`;

  if (!sourceProject || targetCount === 0) return null;

  return (
    <article className={styles.diagramCard}>
      <div className={styles.diagramHeading}>
        <h4 id={`${id}-heading`}>{title}</h4>
        <p>{description}</p>
      </div>
      <section
        className={styles.diagramScroller}
        aria-labelledby={`${id}-heading`}
      >
        <svg
          aria-labelledby={`${id}-title ${id}-description`}
          className={[
            styles.graph,
            kind === "shared-tool" ? styles.sharedGraph : "",
          ].join(" ")}
          data-graph={kind}
          height={graphHeight}
          viewBox={`0 0 ${graphWidth} ${graphHeight}`}
          width={graphWidth}
        >
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-description`}>{description}</desc>
          <defs>
            <marker
              id={markerId}
              markerHeight="8"
              markerWidth="8"
              orient="auto"
              refX="7"
              refY="4"
              viewBox="0 0 8 8"
            >
              <path d="M0 0 8 4 0 8z" />
            </marker>
          </defs>

          {edges.map((edge, index) => {
            const targetProject = projectBySlug.get(edge.toSlug);
            if (!targetProject) return null;

            const targetY = firstTargetY + index * targetStep;
            const sourceCenterY = sourceY;
            const targetCenterY = targetY;
            const path = `M ${sourceX + cardWidth} ${sourceCenterY} C 390 ${sourceCenterY}, 570 ${targetCenterY}, ${targetX} ${targetCenterY}`;

            return (
              <g key={`${edge.fromSlug}-${edge.toSlug}`}>
                <path
                  className={styles.edge}
                  d={path}
                  data-edge-kind={kind}
                  data-edge-from={edge.fromSlug}
                  data-edge-to={edge.toSlug}
                  data-edge-label={edge.label}
                  markerEnd={`url(#${markerId})`}
                >
                  <title>{`${sourceProject.name} to ${targetProject.name}: ${edge.label}`}</title>
                </path>
                <text
                  className={styles.edgeLabel}
                  dominantBaseline="middle"
                  textAnchor="middle"
                  x="490"
                  y={(sourceCenterY + targetCenterY) / 2 - 5}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          <a
            aria-label={`${sourceProject.name} project`}
            data-project-node={sourceProject.slug}
            href={`/projects/${sourceProject.slug}`}
          >
            <rect
              className={styles.projectRect}
              height={cardHeight}
              rx="12"
              width={cardWidth}
              x={sourceX}
              y={sourceY - cardHeight / 2}
            />
            <text
              className={styles.projectName}
              dominantBaseline="middle"
              textAnchor="middle"
              x={sourceX + cardWidth / 2}
              y={sourceY}
            >
              {sourceProject.name}
            </text>
          </a>

          {edges.map((edge, index) => {
            const project = projectBySlug.get(edge.toSlug);
            if (!project) return null;
            const targetY = firstTargetY + index * targetStep;

            return (
              <a
                aria-label={`${project.name} project`}
                data-project-node={project.slug}
                href={`/projects/${project.slug}`}
                key={`node-${project.slug}`}
              >
                <rect
                  className={styles.projectRect}
                  height={cardHeight}
                  rx="12"
                  width={cardWidth}
                  x={targetX}
                  y={targetY - cardHeight / 2}
                />
                <text
                  className={styles.projectName}
                  dominantBaseline="middle"
                  textAnchor="middle"
                  x={targetX + cardWidth / 2}
                  y={targetY}
                >
                  {project.name}
                </text>
              </a>
            );
          })}
        </svg>
      </section>
    </article>
  );
}

export function SystemsMap() {
  const toolProvider = projectBySlug.get("repnix");

  return (
    <section
      aria-labelledby="systems-map-title"
      className={styles.section}
      id="systems-map"
    >
      <div className={styles.heading}>
        <p className={styles.eyebrow}>Across the portfolio</p>
        <h2 id="systems-map-title">
          The systems <em>behind the projects.</em>
        </h2>
        <p>
          Every rectangle is a featured project. Solid lines show product
          integrations; dashed lines show shared repository tooling.
        </p>
      </div>

      <div className={styles.legend}>
        <span>
          <i className={styles.solidKey} /> Product integration
        </span>
        <span>
          <i className={styles.dashedKey} /> Shared project tool
        </span>
      </div>
      <p className={styles.scrollHint}>
        On smaller screens, scroll each diagram horizontally to see every
        connected project.
      </p>

      <div className={styles.map}>
        <section aria-labelledby="integration-title" className={styles.layer}>
          <div className={styles.layerHeading}>
            <h3 id="integration-title">Connected products</h3>
            <p>Projects connect through services in the portfolio.</p>
          </div>
          <div className={styles.diagramGrid} data-graph="integrations">
            {connectedServices.map((service) => (
              <ProjectGraph
                description={`${service.project.name} provides ${service.label.toLowerCase()} to connected portfolio projects.`}
                edges={service.edges}
                id={`integration-${service.project.slug}`}
                key={service.project.slug}
                kind="integration"
                title={service.label}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="shared-title" className={styles.layer}>
          <div className={styles.layerHeading}>
            <h3 id="shared-title">Shared tools and stack</h3>
            <p>Project rectangles show where shared tooling is used.</p>
          </div>
          {toolProvider ? (
            <ProjectGraph
              description="RepNix runs repository health checks for the connected portfolio projects."
              edges={sharedToolEdges}
              id="shared-repnix"
              kind="shared-tool"
              title="Repository health checks"
            />
          ) : null}
        </section>
      </div>
    </section>
  );
}
