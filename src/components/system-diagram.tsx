import type { Project, ProjectSystem } from "@/data/projects";
import styles from "./system-diagram.module.css";

type SystemDiagramProps = {
  project: Project;
  system: ProjectSystem;
};

export function SystemDiagram({ project, system }: SystemDiagramProps) {
  const blockNames = new Map(
    system.blocks.map((block) => [block.id, block.name]),
  );

  return (
    <figure
      className={styles.diagram}
      aria-labelledby={`${project.slug}-system-title`}
    >
      <figcaption className={styles.caption}>
        <p className={styles.eyebrow}>System map</p>
        <h2 id={`${project.slug}-system-title`}>
          How {project.name} fits together
        </h2>
        <p>{system.overview}</p>
      </figcaption>

      <ol
        className={styles.blocks}
        aria-label={`${project.name} system components`}
      >
        {system.blocks.map((block, index) => (
          <li className={styles.block} key={block.id}>
            <span className={styles.blockNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{block.name}</h3>
            <p>{block.description}</p>
            <ul
              aria-label={`${block.name} technologies`}
              className={styles.technologyList}
            >
              {block.technologies.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className={styles.flows}>
        <h3>Connections</h3>
        <ol>
          {system.flows.map((flow) => (
            <li key={`${flow.from}-${flow.to}-${flow.label}`}>
              <span className={styles.endpoint}>
                {blockNames.get(flow.from) ?? flow.from}
              </span>
              <span aria-hidden="true" className={styles.arrow}>
                →
              </span>
              <span className={styles.flowLabel}>{flow.label}</span>
              <span aria-hidden="true" className={styles.arrow}>
                →
              </span>
              <span className={styles.endpoint}>
                {blockNames.get(flow.to) ?? flow.to}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
