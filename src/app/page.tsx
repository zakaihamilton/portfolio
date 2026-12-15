import Link from "next/link";
import { AboutArtwork } from "@/components/about-artwork";
import { Icon } from "@/components/icon";
import { ExternalLink } from "@/components/tooltip";
import { ProjectCard } from "@/components/project-card";
import { ProjectVisual } from "@/components/project-visual";
import { SystemsMap } from "@/components/systems-map";
import { getProject, projectCount, projects } from "@/data/projects";
import styles from "./page.module.css";

const featuredProjects = ["shiftingfront", "zakamurai"].map((slug) => {
  const project = getProject(slug);

  if (!project) {
    throw new Error(`Featured project "${slug}" is missing from the catalog.`);
  }

  return project;
});

export default function HomePage() {
  return (
    <main id="main-content">
      <section aria-labelledby="intro-title" className={styles.hero}>
        <div className={styles.heroCopy} data-reveal suppressHydrationWarning>
          <h1 id="intro-title">
            Big ideas. <em>Software that gets to the point.</em>
          </h1>
          <p className={styles.heroText}>
            I make games, tools, and products that turn complicated systems into
            things people can actually use. Pick a project and see how it works.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryAction} href="#work">
              See the projects <Icon name="arrow-down" size={18} />
            </Link>
            <Link className={styles.secondaryAction} href="#systems-map">
              Explore the system map <Icon name="arrow-down" size={18} />
            </Link>
            <ExternalLink
              className={styles.secondaryAction}
              href="https://github.com/zakaihamilton"
              label="Browse Zakai Hamilton’s code on GitHub, opens in a new tab"
            >
              Browse my code <Icon name="arrow-up-right" size={17} />
            </ExternalLink>
          </div>
        </div>
        <div
          aria-hidden="true"
          className={styles.heroArtwork}
          data-reveal
          suppressHydrationWarning
        >
          <div className={styles.heroGlow} />
          <div className={styles.heroBackCard}>
            <ProjectVisual
              decorative
              project={featuredProjects[1]}
              variant="hero"
              imageSrc="/hero/ideas-abstract.png"
              imageFit="cover"
            />
          </div>
          <div className={styles.heroFrontCard}>
            <ProjectVisual
              decorative
              priority
              project={featuredProjects[0]}
              variant="hero"
              imageSrc="/hero/software-clarity.png"
              imageFit="cover"
            />
          </div>
          <span className={styles.heroSpark} />
        </div>
      </section>

      <section aria-labelledby="work-title" className={styles.work} id="work">
        <div
          className={styles.sectionHeading}
          data-reveal
          suppressHydrationWarning
        >
          <h2 className="displayHeading" id="work-title">
            {projectCount} projects. <em>Many ways to make a mess useful.</em>
          </h2>
          <p>
            Games, platforms, and tools rarely start with the same problem. I
            like finding the useful shape inside each one and making the details
            click.
          </p>
        </div>
        <div className={styles.projectGrid}>
          {projects.map((project) => (
            <div data-reveal key={project.slug} suppressHydrationWarning>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </section>

      <SystemsMap />

      <section
        aria-labelledby="about-title"
        className={styles.about}
        id="about"
      >
        <div className={styles.aboutCopy} data-reveal suppressHydrationWarning>
          <h2 className="displayHeading" id="about-title">
            I turn complex ideas into <em>useful software.</em>
          </h2>
          <p>
            I’m <strong>Zakai Hamilton</strong>. I like starting with a tangled
            system, finding the part that matters, and shaping it into something
            clear and useful.
          </p>
          <p>
            That curiosity has taken me from a seed-driven strategy game to
            privacy-first analytics, publishing and identity platforms, and
            browser-based developer tools. Different domains, the same care for
            how the pieces work together.
          </p>
          <ExternalLink
            className={styles.aboutLink}
            href="https://github.com/zakaihamilton"
            label="Explore more of Zakai Hamilton’s work on GitHub, opens in a new tab"
          >
            Explore more work <Icon name="arrow-up-right" size={17} />
          </ExternalLink>
        </div>
        <AboutArtwork className={styles.aboutArtwork} />
      </section>

      <section
        aria-labelledby="contact-title"
        className={styles.closing}
        data-reveal
        suppressHydrationWarning
      >
        <h2 className="displayHeading" id="contact-title">
          Got a good <em>problem?</em>
        </h2>
        <p>Browse the code, try a project, or see what I’m building next.</p>
        <div className={styles.closingLinks}>
          <ExternalLink
            href="https://github.com/zakaihamilton"
            label="Browse Zakai Hamilton’s code on GitHub, opens in a new tab"
          >
            GitHub <Icon name="arrow-up-right" size={17} />
          </ExternalLink>
          <ExternalLink
            href="https://www.linkedin.com/in/zakai-hamilton"
            label="Zakai Hamilton on LinkedIn, opens in a new tab"
          >
            LinkedIn <Icon name="arrow-up-right" size={17} />
          </ExternalLink>
          <ExternalLink
            href="https://shiftingfront.com"
            label="Play Shifting Front, opens in a new tab"
          >
            Play Shifting Front <Icon name="arrow-up-right" size={17} />
          </ExternalLink>
          <ExternalLink
            href="https://hostpresent.com"
            label="Visit Host Present, opens in a new tab"
          >
            Visit Host Present <Icon name="arrow-up-right" size={17} />
          </ExternalLink>
        </div>
      </section>
    </main>
  );
}
