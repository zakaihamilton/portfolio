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
  fromSide?: Side;
  toSide?: Side;
  fromOffsetX?: number;
  fromOffsetY?: number;
  toOffsetX?: number;
  toOffsetY?: number;
  via?: Point[];
};
type GroupLabel = { label: string; x: number; y: number };
type GraphLayout = {
  name: "desktop" | "mobile";
  width: number;
  height: number;
  cardWidth: number;
  cardHeight: number;
  positions: Record<string, Point>;
  routes: Record<string, Route>;
  groups: GroupLabel[];
};

const projectBySlug = new Map(
  projects.map((project) => [project.slug, project]),
);
const projectSlugs = new Set(projectBySlug.keys());

const layouts: GraphLayout[] = [
  {
    name: "desktop",
    width: 1200,
    height: 710,
    cardWidth: 190,
    cardHeight: 58,
    positions: {
      perminister: { x: 40, y: 120 },
      peerovo: { x: 40, y: 610 },
      nanogres: { x: 410, y: 205 },
      visitoring: { x: 410, y: 425 },
      zakamurai: { x: 830, y: 90 },
      postparticle: { x: 830, y: 190 },
      jobatarium: { x: 830, y: 350 },
      hostpresent: { x: 830, y: 490 },
      shiftingfront: { x: 830, y: 610 },
    },
    routes: {
      "perminister->nanogres": {
        via: [
          { x: 300, y: 149 },
          { x: 300, y: 234 },
        ],
      },
      "perminister->visitoring": {
        via: [
          { x: 300, y: 149 },
          { x: 300, y: 454 },
        ],
      },
      "perminister->postparticle": {
        fromSide: "right",
        toSide: "top",
        via: [
          { x: 300, y: 149 },
          { x: 300, y: 160 },
          { x: 925, y: 160 },
        ],
      },
      "perminister->jobatarium": {
        fromSide: "right",
        toSide: "top",
        toOffsetX: -55,
        via: [
          { x: 300, y: 149 },
          { x: 300, y: 315 },
          { x: 870, y: 315 },
        ],
      },
      "nanogres->visitoring": {
        fromSide: "bottom",
        toSide: "top",
      },
      "nanogres->jobatarium": {
        fromSide: "bottom",
        toSide: "top",
        via: [
          { x: 505, y: 290 },
          { x: 925, y: 290 },
        ],
      },
      "peerovo->hostpresent": {
        via: [
          { x: 300, y: 639 },
          { x: 300, y: 519 },
        ],
      },
      "peerovo->shiftingfront": {
        toSide: "top",
        toOffsetX: -40,
        via: [
          { x: 300, y: 639 },
          { x: 300, y: 590 },
          { x: 885, y: 590 },
        ],
      },
      "visitoring->zakamurai": {
        fromSide: "right",
        toSide: "top",
        via: [
          { x: 1040, y: 454 },
          { x: 1040, y: 58 },
          { x: 925, y: 58 },
        ],
      },
      "visitoring->jobatarium": {
        fromSide: "right",
        toSide: "left",
        toOffsetY: 10,
        via: [
          { x: 700, y: 454 },
          { x: 700, y: 389 },
        ],
      },
      "visitoring->hostpresent": {
        fromSide: "right",
        toSide: "top",
        via: [
          { x: 1040, y: 454 },
          { x: 925, y: 454 },
        ],
      },
      "visitoring->shiftingfront": {
        fromSide: "right",
        toSide: "top",
        toOffsetX: 40,
        via: [
          { x: 1040, y: 454 },
          { x: 1040, y: 575 },
          { x: 965, y: 575 },
        ],
      },
    },
    groups: [
      { label: "Upstream providers", x: 40, y: 40 },
      { label: "Shared services", x: 410, y: 40 },
      { label: "Products using them", x: 830, y: 40 },
    ],
  },
  {
    name: "mobile",
    width: 410,
    height: 870,
    cardWidth: 140,
    cardHeight: 54,
    positions: {
      perminister: { x: 10, y: 74 },
      peerovo: { x: 235, y: 74 },
      nanogres: { x: 10, y: 254 },
      visitoring: { x: 235, y: 254 },
      postparticle: { x: 10, y: 450 },
      zakamurai: { x: 235, y: 450 },
      jobatarium: { x: 10, y: 630 },
      hostpresent: { x: 235, y: 630 },
      shiftingfront: { x: 128, y: 800 },
    },
    routes: {
      "perminister->nanogres": {
        fromSide: "bottom",
        toSide: "top",
        via: [
          { x: 80, y: 160 },
          { x: 180, y: 160 },
          { x: 180, y: 244 },
          { x: 80, y: 244 },
        ],
      },
      "perminister->visitoring": {
        fromSide: "bottom",
        toSide: "top",
        via: [
          { x: 80, y: 174 },
          { x: 305, y: 174 },
        ],
      },
      "perminister->postparticle": {
        fromSide: "right",
        toSide: "top",
        via: [
          { x: 158, y: 101 },
          { x: 158, y: 435 },
          { x: 80, y: 435 },
        ],
      },
      "perminister->jobatarium": {
        fromSide: "right",
        toSide: "top",
        toOffsetX: -25,
        via: [
          { x: 158, y: 101 },
          { x: 158, y: 580 },
          { x: 55, y: 580 },
        ],
      },
      "nanogres->visitoring": {},
      "nanogres->jobatarium": {
        fromSide: "bottom",
        toSide: "top",
        toOffsetX: 10,
        via: [
          { x: 80, y: 350 },
          { x: 174, y: 350 },
          { x: 174, y: 600 },
          { x: 90, y: 600 },
        ],
      },
      "peerovo->hostpresent": {
        fromSide: "right",
        toSide: "right",
        via: [
          { x: 382, y: 101 },
          { x: 382, y: 657 },
        ],
      },
      "peerovo->shiftingfront": {
        fromSide: "right",
        toSide: "top",
        toOffsetX: -35,
        via: [
          { x: 382, y: 101 },
          { x: 382, y: 760 },
          { x: 163, y: 760 },
        ],
      },
      "visitoring->zakamurai": {
        fromSide: "bottom",
        toSide: "top",
      },
      "visitoring->jobatarium": {
        fromSide: "bottom",
        toSide: "top",
        toOffsetX: 45,
        via: [
          { x: 305, y: 330 },
          { x: 211, y: 330 },
          { x: 211, y: 620 },
          { x: 125, y: 620 },
        ],
      },
      "visitoring->hostpresent": {
        fromSide: "bottom",
        toSide: "top",
        toOffsetX: -35,
        via: [
          { x: 305, y: 330 },
          { x: 211, y: 330 },
          { x: 211, y: 585 },
          { x: 270, y: 585 },
        ],
      },
      "visitoring->shiftingfront": {
        fromSide: "right",
        toSide: "top",
        via: [
          { x: 400, y: 281 },
          { x: 400, y: 770 },
          { x: 198, y: 770 },
        ],
      },
    },
    groups: [
      { label: "Upstream providers", x: 10, y: 32 },
      { label: "Shared services", x: 10, y: 212 },
      { label: "Products using them", x: 10, y: 408 },
    ],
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
    if (side === "top") return { x: center.x, y: position.y };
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
  start.x += route.fromOffsetX ?? 0;
  start.y += route.fromOffsetY ?? 0;
  end.x += route.toOffsetX ?? 0;
  end.y += route.toOffsetY ?? 0;
  const points = route.via
    ? [start, ...route.via, end]
    : sameColumn || sameRow
      ? [start, end]
      : [start, { x: end.x, y: start.y }, end];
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
        Nine featured projects appear once in three stages: upstream providers,
        shared services, and products using them. Solid right-angle arrows point
        from provider to consumer. Line color identifies the service provider;
        full connection descriptions follow the diagram.
      </desc>
      <defs>
        {providers.map(({ project }) => (
          <marker
            className={styles[`provider_${project.slug}`]}
            id={`systems-map-${layout.name}-arrow-${project.slug}`}
            key={project.slug}
            markerHeight="8"
            markerUnits="userSpaceOnUse"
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

      {layout.groups.map((group) => (
        <text
          className={styles.groupName}
          data-graph-group={group.label}
          key={group.label}
          x={group.x}
          y={group.y}
        >
          {group.label}
        </text>
      ))}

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
          <path
            className={`${styles.edge} ${styles[`provider_${edge.providerSlug}`]}`}
            d={path}
            data-edge-from={edge.fromSlug}
            data-edge-kind={edge.kind}
            data-edge-label={edge.label}
            data-edge-provider={edge.providerSlug}
            data-edge-to={edge.toSlug}
            key={`${edge.kind}-${edge.fromSlug}-${edge.toSlug}`}
            markerEnd={`url(#systems-map-${layout.name}-arrow-${edge.providerSlug})`}
          >
            <title>
              {`${project.name} to ${destination.name}: ${edge.label}; provided by ${provider.name}`}
            </title>
          </path>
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
        <h2 className="displayHeading" id="systems-map-title">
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
