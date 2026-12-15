import Link from "next/link";
import { projects } from "@/data/projects";
import { portfolioConnections } from "@/data/project-systems";
import styles from "./systems-map.module.css";

const projectBySlug = new Map(
  projects.map((project) => [project.slug, project]),
);

const integrations = portfolioConnections.filter(
  (connection) => connection.kind === "integration",
);
const sharedTools = portfolioConnections.filter(
  (connection) => connection.kind === "shared-tool",
);

const sharedTechnologies = new Map<string, string[]>();
for (const project of projects) {
  for (const technology of project.technologies) {
    const users = sharedTechnologies.get(technology) ?? [];
    users.push(project.slug);
    sharedTechnologies.set(technology, users);
  }
}

const commonTechnologies = [...sharedTechnologies.entries()]
  .filter(([, users]) => users.length > 1)
  .sort(([first], [second]) => first.localeCompare(second));

function ProjectNode({ slug }: { slug: string }) {
  const project = projectBySlug.get(slug);
  if (!project) return <span className={styles.node}>{slug}</span>;

  return (
    <Link className={styles.node} href={`/projects/${slug}`}>
      {project.name}
    </Link>
  );
}

function ExternalNode({ label }: { label: string }) {
  return (
    <span className={[styles.node, styles.external].join(" ")}>
      {label} <small>outside the featured projects</small>
    </span>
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
          Some projects share services and tools. These links come from the
          projects’ integration guides, package manifests, and runtime
          configuration.
        </p>
      </div>

      <div className={styles.legend}>
        <span>
          <i className={styles.solidKey} /> Product integration
        </span>
        <span>
          <i className={styles.dashedKey} /> Shared tool or technology
        </span>
      </div>

      <div className={styles.map}>
        <section aria-labelledby="integration-title" className={styles.layer}>
          <div className={styles.layerHeading}>
            <h3 id="integration-title">Connected products</h3>
            <p>One system calls another to provide a service.</p>
          </div>
          <ul className={styles.edges}>
            {integrations.map((connection) => (
              <li
                className={styles.integration}
                key={`${connection.fromSlug ?? connection.fromLabel}-${connection.toSlug ?? connection.toLabel}`}
              >
                {connection.fromSlug ? (
                  <ProjectNode slug={connection.fromSlug} />
                ) : (
                  <ExternalNode
                    label={connection.fromLabel ?? "External system"}
                  />
                )}
                <span aria-hidden="true" className={styles.solidArrow}>
                  →
                </span>
                <span className={styles.edgeLabel}>{connection.label}</span>
                {connection.toSlug ? (
                  <ProjectNode slug={connection.toSlug} />
                ) : (
                  <ExternalNode
                    label={connection.toLabel ?? "External system"}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="shared-title" className={styles.layer}>
          <div className={styles.layerHeading}>
            <h3 id="shared-title">Shared tools and stack</h3>
            <p>
              Dashed links show reuse across separate projects, not shared
              runtime data.
            </p>
          </div>

          <div className={styles.sharedGroups}>
            <article className={styles.sharedGroup}>
              <div className={styles.sharedTitle}>
                <ProjectNode slug="repnix" />
                <span>runs repository health checks in</span>
              </div>
              <ul
                className={styles.projectPills}
                aria-label="Repositories checked by RepNix"
              >
                {sharedTools.map((connection) => (
                  <li key={connection.toSlug ?? connection.toLabel}>
                    {connection.toSlug ? (
                      <ProjectNode slug={connection.toSlug} />
                    ) : (
                      <ExternalNode
                        label={connection.toLabel ?? "External system"}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </article>

            {commonTechnologies.map(([technology, users]) => (
              <article className={styles.sharedGroup} key={technology}>
                <div className={styles.sharedTitle}>
                  <span className={styles.techNode}>{technology}</span>
                  <span>used by</span>
                </div>
                <ul
                  className={styles.projectPills}
                  aria-label={`${technology} projects`}
                >
                  {users.map((slug) => (
                    <li key={slug}>
                      <ProjectNode slug={slug} />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
