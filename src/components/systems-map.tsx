import { projects } from "@/data/projects";
import { portfolioConnections } from "@/data/project-systems";
import styles from "./systems-map.module.css";

type Point = { x: number; y: number };
type GraphEdge = {
  fromSlug: string;
  toSlug: string;
  providerSlug: string;
  kind: "integration" | "shared-tool";
  label: string;
};

const projectBySlug = new Map(
  projects.map((project) => [project.slug, project]),
);
const projectSlugs = new Set(projectBySlug.keys());

const projectPositions: Record<string, Point> = {
  perminister: { x: 70, y: 78 },
  postparticle: { x: 505, y: 78 },
  zakamurai: { x: 940, y: 78 },
  nanogres: { x: 70, y: 300 },
  visitoring: { x: 505, y: 300 },
  hostpresent: { x: 940, y: 300 },
  peerovo: { x: 70, y: 522 },
  jobatarium: { x: 505, y: 522 },
  shiftingfront: { x: 940, y: 522 },
  repnix: { x: 505, y: 744 },
};

const graphEdges: GraphEdge[] = portfolioConnections.flatMap(
  (connection): GraphEdge[] => {
    if (
      !connection.fromSlug ||
      !connection.toSlug ||
      !projectSlugs.has(connection.fromSlug) ||
      !projectSlugs.has(connection.toSlug)
    ) {
      return [];
    }

    if (connection.kind === "integration") {
      return [
        {
          fromSlug: connection.toSlug,
          toSlug: connection.fromSlug,
          providerSlug: connection.toSlug,
          kind: connection.kind,
          label: connection.label,
        },
      ];
    }

    return [
      {
        fromSlug: connection.fromSlug,
        toSlug: connection.toSlug,
        providerSlug: connection.fromSlug,
        kind: connection.kind,
        label: connection.label,
      },
    ];
  },
);

const providers = [
  { slug: "perminister", service: "Identity and access" },
  { slug: "nanogres", service: "Database service" },
  { slug: "peerovo", service: "Peer connections" },
  { slug: "visitoring", service: "Website analytics" },
  { slug: "repnix", service: "Repository health checks" },
].flatMap(({ slug, service }) => {
  const project = projectBySlug.get(slug);
  return project ? [{ project, service }] : [];
});

const graphWidth = 1200;
const graphHeight = 860;
const cardWidth = 190;
const cardHeight = 58;

// Spread captions along their own paths so the denser center of the map stays
// readable. Values are positions along the curve from provider to consumer.
const labelPositionByConnection: Record<string, number> = {
  "perminister->postparticle": 0.5,
  "perminister->visitoring": 0.34,
  "perminister->nanogres": 0.42,
  "perminister->jobatarium": 0.7,
  "nanogres->visitoring": 0.55,
  "nanogres->jobatarium": 0.32,
  "peerovo->hostpresent": 0.68,
  "peerovo->shiftingfront": 0.52,
  "visitoring->hostpresent": 0.58,
  "visitoring->shiftingfront": 0.72,
  "visitoring->zakamurai": 0.32,
  "visitoring->jobatarium": 0.55,
};

function getConnectionPath(
  from: Point,
  to: Point,
  bend: number,
  labelT: number,
): { d: string; label: Point } {
  const fromCenter = { x: from.x + cardWidth / 2, y: from.y + cardHeight / 2 };
  const toCenter = { x: to.x + cardWidth / 2, y: to.y + cardHeight / 2 };
  const dx = toCenter.x - fromCenter.x;
  const dy = toCenter.y - fromCenter.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / distance;
  const uy = dy / distance;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const start = horizontal
    ? {
        x: fromCenter.x + (Math.sign(dx || 1) * cardWidth) / 2,
        y: fromCenter.y,
      }
    : {
        x: fromCenter.x,
        y: fromCenter.y + (Math.sign(dy || 1) * cardHeight) / 2,
      };
  const end = horizontal
    ? {
        x: toCenter.x - (Math.sign(dx || 1) * cardWidth) / 2,
        y: toCenter.y,
      }
    : {
        x: toCenter.x,
        y: toCenter.y - (Math.sign(dy || 1) * cardHeight) / 2,
      };
  const curve = distance * 0.34;
  const px = -uy;
  const py = ux;
  const control1 = {
    x: start.x + ux * curve + px * bend,
    y: start.y + uy * curve + py * bend,
  };
  const control2 = {
    x: end.x - ux * curve + px * bend,
    y: end.y - uy * curve + py * bend,
  };
  const remaining = 1 - labelT;
  const label = {
    x:
      remaining ** 3 * start.x +
      3 * remaining ** 2 * labelT * control1.x +
      3 * remaining * labelT ** 2 * control2.x +
      labelT ** 3 * end.x,
    y:
      remaining ** 3 * start.y +
      3 * remaining ** 2 * labelT * control1.y +
      3 * remaining * labelT ** 2 * control2.y +
      labelT ** 3 * end.y -
      6,
  };

  return {
    d: `M ${start.x} ${start.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`,
    label,
  };
}

function getShortLabel(label: string): string {
  if (label === "identity and project access") return "Identity access";
  if (label === "identity and organization permissions") {
    return "Organization access";
  }
  if (label === "identity, access, and worker keys") {
    return "Identity + worker keys";
  }
  if (label === "PostgreSQL via workload identity") return "PostgreSQL";
  if (label === "peer tickets, signaling, and ICE settings") {
    return "Peer setup";
  }
  if (label === "scoped peer tickets for online skirmishes") {
    return "Peer tickets";
  }
  if (label === "website analytics") return "Analytics";
  if (label === "dashboard page view analytics") return "Page analytics";
  if (label === "repository health checks") return "Repo checks";
  return label;
}

function ProjectGraph() {
  return (
    <figure className={styles.diagram}>
      <ul aria-label="Connection legend" className={styles.legend}>
        {providers.map(({ project, service }) => (
          <li className={styles.providerLegend} key={project.slug}>
            <i
              aria-hidden="true"
              className={`${styles.providerKey} ${styles[`provider_${project.slug}`]}`}
            />
            <span>
              <strong>{project.name}</strong> · {service}
            </span>
          </li>
        ))}
        <li className={styles.kindLegend}>
          <i aria-hidden="true" className={styles.solidKey} /> Product
          integration
        </li>
        <li className={styles.kindLegend}>
          <i aria-hidden="true" className={styles.dashedKey} /> Shared tooling
        </li>
      </ul>

      <div className={styles.diagramScroller}>
        <svg
          aria-labelledby="systems-graph-title systems-graph-description"
          className={styles.graph}
          data-graph="portfolio"
          height={graphHeight}
          viewBox={`0 0 ${graphWidth} ${graphHeight}`}
          width={graphWidth}
        >
          <title id="systems-graph-title">Portfolio project connections</title>
          <desc id="systems-graph-description">
            All ten featured projects appear once. Solid lines show product
            integrations and dashed lines show RepNix repository checks. Line
            color identifies the project providing the service or tool.
          </desc>
          <defs>
            {providers.map(({ project }) => (
              <marker
                className={styles[`provider_${project.slug}`]}
                id={`systems-map-arrow-${project.slug}`}
                key={project.slug}
                markerHeight="8"
                markerWidth="8"
                orient="auto"
                refX="7"
                refY="4"
                viewBox="0 0 8 8"
              >
                <path d="M0 0 8 4 0 8z" />
              </marker>
            ))}
          </defs>

          {graphEdges.map((edge) => {
            const source = projectPositions[edge.fromSlug];
            const target = projectPositions[edge.toSlug];
            const project = projectBySlug.get(edge.fromSlug);
            const destination = projectBySlug.get(edge.toSlug);
            const provider = projectBySlug.get(edge.providerSlug);

            if (!source || !target || !project || !destination || !provider) {
              return null;
            }

            const relatedEdges = graphEdges.filter(
              (candidate) =>
                candidate.kind === edge.kind &&
                candidate.fromSlug === edge.fromSlug,
            );
            const edgeIndex = relatedEdges.indexOf(edge);
            const bend =
              relatedEdges.length > 1
                ? (edgeIndex - (relatedEdges.length - 1) / 2) * 22
                : 0;
            const path = getConnectionPath(
              source,
              target,
              bend,
              labelPositionByConnection[`${edge.fromSlug}->${edge.toSlug}`] ??
                0.5,
            );
            const label = getShortLabel(edge.label);

            return (
              <g key={`${edge.kind}-${edge.fromSlug}-${edge.toSlug}`}>
                <path
                  className={`${styles.edge} ${styles[`provider_${edge.providerSlug}`]} ${edge.kind === "shared-tool" ? styles.sharedEdge : ""}`}
                  d={path.d}
                  data-edge-from={edge.fromSlug}
                  data-edge-kind={edge.kind}
                  data-edge-label={edge.label}
                  data-edge-provider={edge.providerSlug}
                  data-edge-to={edge.toSlug}
                  markerEnd={`url(#systems-map-arrow-${edge.providerSlug})`}
                >
                  <title>
                    {`${project.name} to ${destination.name}: ${edge.label}; provided by ${provider.name}`}
                  </title>
                </path>
                {edge.kind === "integration" ? (
                  <text
                    className={styles.edgeLabel}
                    dominantBaseline="middle"
                    textAnchor="middle"
                    x={path.label.x}
                    y={path.label.y}
                  >
                    {label}
                  </text>
                ) : null}
              </g>
            );
          })}

          {projects.map((project) => {
            const position = projectPositions[project.slug];
            if (!position) return null;

            return (
              <a
                aria-label={`${project.name} project`}
                data-project-node={project.slug}
                href={`/projects/${project.slug}`}
                key={project.slug}
              >
                <rect
                  className={styles.projectRect}
                  height={cardHeight}
                  rx="12"
                  width={cardWidth}
                  x={position.x}
                  y={position.y}
                />
                <text
                  className={styles.projectName}
                  dominantBaseline="middle"
                  textAnchor="middle"
                  x={position.x + cardWidth / 2}
                  y={position.y + cardHeight / 2}
                >
                  {project.name}
                </text>
              </a>
            );
          })}
        </svg>
      </div>
      <figcaption className={styles.caption}>
        Follow each line from the provider project to the project using it.
        Dashed lines show RepNix repository health checks.
      </figcaption>
      <ul aria-label="Connections in this diagram" className={styles.srOnly}>
        {graphEdges.map((edge) => {
          const provider = projectBySlug.get(edge.providerSlug);
          const destination = projectBySlug.get(edge.toSlug);
          if (!provider || !destination) return null;

          return (
            <li
              key={`description-${edge.kind}-${edge.fromSlug}-${edge.toSlug}`}
            >
              {edge.kind === "integration"
                ? `${provider.name} provides ${edge.label} to ${destination.name}.`
                : `${provider.name} runs ${edge.label} for ${destination.name}.`}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export function SystemsMap() {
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
          One diagram connects all ten featured projects. Line color identifies
          the project providing the service; line style distinguishes product
          integrations from shared tooling.
        </p>
      </div>
      <p className={styles.scrollHint}>
        On narrower screens, scroll the diagram horizontally to follow every
        connection.
      </p>
      <div className={styles.map}>
        <ProjectGraph />
      </div>
    </section>
  );
}
