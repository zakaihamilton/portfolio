import { projects } from "@/data/projects";
import { portfolioConnections } from "@/data/project-systems";
import styles from "./systems-map.module.css";

type Point = { x: number; y: number };
type GraphEdge = {
  fromSlug: string;
  toSlug: string;
  providerSlug: string;
  kind: "integration";
  label: string;
};
type Side = "left" | "right" | "top" | "bottom";
type Route = {
  laneX?: number;
  vertical?: boolean;
  fromSide?: Side;
  toSide?: Side;
  toOffsetX?: number;
  approachY?: number;
};
type GraphLayout = {
  name: "desktop" | "mobile";
  width: number;
  height: number;
  cardWidth: number;
  cardHeight: number;
  positions: Record<string, Point>;
  routes: Record<string, Route>;
};

const projectBySlug = new Map(
  projects.map((project) => [project.slug, project]),
);
const projectSlugs = new Set(projectBySlug.keys());

const layouts: GraphLayout[] = [
  {
    name: "desktop",
    width: 1200,
    height: 700,
    cardWidth: 190,
    cardHeight: 58,
    positions: {
      perminister: { x: 40, y: 100 },
      nanogres: { x: 330, y: 100 },
      postparticle: { x: 330, y: 500 },
      visitoring: { x: 620, y: 300 },
      peerovo: { x: 40, y: 600 },
      zakamurai: { x: 910, y: 50 },
      jobatarium: { x: 910, y: 410 },
      hostpresent: { x: 910, y: 500 },
      shiftingfront: { x: 910, y: 600 },
    },
    routes: {
      "perminister->postparticle": { laneX: 265 },
      "perminister->visitoring": { laneX: 285 },
      "perminister->jobatarium": {
        laneX: 940,
        toSide: "top",
        toOffsetX: -65,
      },
      "nanogres->visitoring": { laneX: 560 },
      "nanogres->jobatarium": {
        laneX: 1005,
        toSide: "top",
        toOffsetX: 0,
      },
      "peerovo->hostpresent": { laneX: 730 },
      "peerovo->shiftingfront": {
        laneX: 960,
        toSide: "top",
        toOffsetX: -45,
        approachY: 570,
      },
      "visitoring->zakamurai": { laneX: 850 },
      "visitoring->jobatarium": {
        laneX: 1075,
        toSide: "top",
        toOffsetX: 70,
      },
      "visitoring->hostpresent": { laneX: 850, toSide: "top" },
      "visitoring->shiftingfront": {
        laneX: 1050,
        toSide: "top",
        toOffsetX: 45,
      },
    },
  },
  {
    name: "mobile",
    width: 350,
    height: 960,
    cardWidth: 140,
    cardHeight: 54,
    positions: {
      perminister: { x: 10, y: 40 },
      postparticle: { x: 200, y: 40 },
      nanogres: { x: 10, y: 210 },
      jobatarium: { x: 200, y: 550 },
      visitoring: { x: 10, y: 380 },
      zakamurai: { x: 200, y: 380 },
      peerovo: { x: 10, y: 720 },
      shiftingfront: { x: 200, y: 720 },
      hostpresent: { x: 200, y: 890 },
    },
    routes: {
      "perminister->visitoring": {
        laneX: 160,
        fromSide: "right",
        toSide: "right",
      },
      "perminister->jobatarium": {
        laneX: 235,
        toSide: "top",
        toOffsetX: -35,
      },
      "nanogres->visitoring": { vertical: true },
      "nanogres->jobatarium": {
        laneX: 270,
        toSide: "top",
        toOffsetX: 0,
      },
      "peerovo->hostpresent": { laneX: 175 },
      "peerovo->shiftingfront": {
        laneX: 215,
        toSide: "top",
        toOffsetX: -55,
        approachY: 696,
      },
      "visitoring->jobatarium": {
        laneX: 305,
        toSide: "top",
        toOffsetX: 35,
      },
      "visitoring->hostpresent": { laneX: 180, toSide: "top" },
      "visitoring->shiftingfront": {
        laneX: 275,
        toSide: "top",
        toOffsetX: 5,
      },
    },
  },
];

const graphEdges: GraphEdge[] = portfolioConnections.flatMap(
  (connection): GraphEdge[] => {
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
        fromSlug: connection.toSlug,
        toSlug: connection.fromSlug,
        providerSlug: connection.toSlug,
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
].flatMap(({ slug, service }) => {
  const project = projectBySlug.get(slug);
  return project ? [{ project, service }] : [];
});

function getConnectionPath(
  from: Point,
  to: Point,
  layout: GraphLayout,
  route: Route,
): string {
  const fromCenter = {
    x: from.x + layout.cardWidth / 2,
    y: from.y + layout.cardHeight / 2,
  };
  const toCenter = {
    x: to.x + layout.cardWidth / 2,
    y: to.y + layout.cardHeight / 2,
  };
  const getAnchor = (position: Point, center: Point, side: Side) => {
    if (side === "left") return { x: position.x, y: center.y };
    if (side === "right")
      return { x: position.x + layout.cardWidth, y: center.y };
    if (side === "top")
      return { x: center.x + (route.toOffsetX ?? 0), y: position.y };
    return { x: center.x, y: position.y + layout.cardHeight };
  };
  const sameColumn = Math.abs(fromCenter.x - toCenter.x) < 1;
  const sameRow = Math.abs(fromCenter.y - toCenter.y) < 1;
  const fromSide =
    route.fromSide ??
    (sameColumn
      ? fromCenter.y < toCenter.y
        ? "bottom"
        : "top"
      : fromCenter.x < toCenter.x
        ? "right"
        : "left");
  const toSide =
    route.toSide ??
    (sameColumn
      ? fromCenter.y < toCenter.y
        ? "top"
        : "bottom"
      : fromCenter.x < toCenter.x
        ? "left"
        : "right");
  const start = getAnchor(from, fromCenter, fromSide);
  const end = getAnchor(to, toCenter, toSide);
  let points: Point[];
  if (route.approachY !== undefined) {
    points = [
      start,
      { x: route.laneX ?? start.x, y: start.y },
      { x: route.laneX ?? start.x, y: route.approachY },
      { x: end.x, y: route.approachY },
      end,
    ];
  } else if (route.vertical) {
    points = [start, end];
  } else if (route.laneX !== undefined) {
    points = [
      start,
      { x: route.laneX, y: start.y },
      { x: route.laneX, y: end.y },
      end,
    ];
  } else if (sameColumn || sameRow) {
    points = [start, end];
  } else {
    const routeX = route.laneX ?? start.x + (end.x - start.x) / 2;
    points = [start, { x: routeX, y: start.y }, { x: routeX, y: end.y }, end];
  }
  const distinctPoints = points.filter(
    (point, index) =>
      index === 0 ||
      point.x !== points[index - 1].x ||
      point.y !== points[index - 1].y,
  );
  const path = distinctPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  return path;
}

function DiagramSvg({ layout }: { layout: GraphLayout }) {
  return (
    <svg
      aria-labelledby={`systems-graph-${layout.name}-title systems-graph-${layout.name}-description`}
      className={`${styles.graph} ${layout.name === "desktop" ? styles.desktopGraph : styles.mobileGraph}`}
      data-graph={`portfolio-${layout.name}`}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width={layout.width}
    >
      <title id={`systems-graph-${layout.name}-title`}>
        Portfolio project connections
      </title>
      <desc id={`systems-graph-${layout.name}-description`}>
        Nine featured projects appear once. Right-angle solid lines show product
        integrations. Line color identifies each service provider.
      </desc>
      <defs>
        {providers.map(({ project }) => (
          <marker
            className={styles[`provider_${project.slug}`]}
            id={`systems-map-${layout.name}-arrow-${project.slug}`}
            key={project.slug}
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="8"
            refY="4"
            viewBox="0 0 8 8"
          >
            <path d="M0 0 8 4 0 8z" />
          </marker>
        ))}
      </defs>

      {graphEdges.map((edge) => {
        const source = layout.positions[edge.fromSlug];
        const target = layout.positions[edge.toSlug];
        const project = projectBySlug.get(edge.fromSlug);
        const destination = projectBySlug.get(edge.toSlug);
        const provider = projectBySlug.get(edge.providerSlug);

        if (!source || !target || !project || !destination || !provider) {
          return null;
        }

        const path = getConnectionPath(
          source,
          target,
          layout,
          layout.routes[`${edge.fromSlug}->${edge.toSlug}`] ?? {},
        );

        return (
          <g key={`${edge.kind}-${edge.fromSlug}-${edge.toSlug}`}>
            <path
              className={`${styles.edge} ${styles[`provider_${edge.providerSlug}`]}`}
              d={path}
              data-edge-from={edge.fromSlug}
              data-edge-kind={edge.kind}
              data-edge-label={edge.label}
              data-edge-provider={edge.providerSlug}
              data-edge-to={edge.toSlug}
              markerEnd={`url(#systems-map-${layout.name}-arrow-${edge.providerSlug})`}
            >
              <title>
                {`${project.name} to ${destination.name}: ${edge.label}; provided by ${provider.name}`}
              </title>
            </path>
          </g>
        );
      })}

      {projects.map((project) => {
        const position = layout.positions[project.slug];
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
              height={layout.cardHeight}
              rx="12"
              width={layout.cardWidth}
              x={position.x}
              y={position.y}
            />
            <text
              className={styles.projectName}
              dominantBaseline="middle"
              textAnchor="middle"
              x={position.x + layout.cardWidth / 2}
              y={position.y + layout.cardHeight / 2}
            >
              {project.name}
            </text>
          </a>
        );
      })}
    </svg>
  );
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
      </ul>
      <div className={styles.graphContainer} data-graph-container>
        {layouts.map((layout) => (
          <DiagramSvg key={layout.name} layout={layout} />
        ))}
      </div>
      <figcaption className={styles.caption}>
        Follow each line from the provider project to the project using it.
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
              {provider.name} provides {edge.label} to {destination.name}.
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
          One diagram connects the featured projects through documented product
          integrations. Line color identifies the service provider.
        </p>
      </div>
      <div className={styles.map} data-map-frame>
        <ProjectGraph />
      </div>
    </section>
  );
}
