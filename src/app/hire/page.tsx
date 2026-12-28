import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Layers, Network, SquareTerminal } from "lucide-react";
import { Icon } from "@/components/icon";
import { getHireContact } from "@/data/hire-contact";
import { getProject } from "@/data/projects";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Engineering Studio",
  description:
    "Senior software architecture, prototypes, and platform delivery by Zakai Hamilton. Arrange an introduction with Yochanan Perez.",
  openGraph: {
    title: "Zakai Hamilton — Engineering Studio",
    description:
      "Hands-on architecture and platform delivery for ambitious products.",
    type: "website",
  },
};

const services = [
  {
    name: "Bridge sprint",
    icon: Layers,
    description:
      "Turn an idea into a working prototype with a foundation your team can continue building on.",
  },
  {
    name: "Technical diligence",
    icon: SquareTerminal,
    description:
      "Get a hands-on review of architecture, code quality, and risks before a major decision.",
  },
  {
    name: "Architecture leadership",
    icon: Network,
    description:
      "Bring senior technical leadership to the platform decisions and delivery that matter.",
  },
];

const process = [
  {
    name: "Discover",
    description:
      "Start with Yochanan Perez. He learns about your project, timeline, and what you need to accomplish.",
  },
  {
    name: "Build",
    description:
      "Once Yochanan confirms the fit, Zakai scopes the work with your team and builds the agreed solution.",
  },
  {
    name: "Handover",
    description:
      "Receive the agreed deliverables, architecture notes, and a walkthrough so your team can carry the work forward.",
  },
];

const selectedWork = ["zakamurai", "visitoring", "perminister"].map((slug) => {
  const project = getProject(slug);
  if (!project) {
    throw new Error(`Selected project "${slug}" is missing from the catalog.`);
  }
  return project;
});

export default function HirePage() {
  const contact = getHireContact();
  const introductionHref = contact?.isBookingLink ? contact.href : "#contact";

  return (
    <div className={styles.studio}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link
            className={styles.brand}
            href="/"
            aria-label="Zakai Hamilton home"
          >
            <span className={styles.mark} aria-hidden="true">
              Z
            </span>
            Zakai Hamilton
          </Link>
          <nav className={styles.navigation} aria-label="Studio navigation">
            <a href="#work">Work</a>
            <a href="#services">Services</a>
            <a href="#process">Process</a>
          </nav>
          <a className={styles.headerAction} href={introductionHref}>
            Book an Introduction
          </a>
        </div>
      </header>

      <main id="main-content">
        <section className={styles.hero} aria-labelledby="hire-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Engineering studio</p>
              <h1 id="hire-title">
                Senior engineering
                <br className={styles.heroBreak} /> for <span>ambitious</span>
                <br className={styles.heroBreak} /> products.
              </h1>
              <p className={styles.lead}>
                Architecture, prototypes, and platform delivery with hands-on
                technical leadership.
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryAction} href={introductionHref}>
                  Book an Introduction
                </a>
                <p className={styles.contactNote}>
                  First contact with <strong>Yochanan Perez</strong>
                </p>
              </div>
            </div>
            <div className={styles.heroArt}>
              <Image
                alt="Engagement process from discovery through build to handover"
                height={941}
                priority
                sizes="(max-width: 800px) 92vw, 52vw"
                src="/hire/engagement-process.png"
                width={1672}
              />
            </div>
          </div>
        </section>

        <section
          className={styles.services}
          id="services"
          aria-labelledby="services-title"
        >
          <div className={styles.container}>
            <h2 className={styles.sectionTitle} id="services-title">
              Ways to work together
            </h2>
            <div className={styles.serviceGrid}>
              {services.map((service) => (
                <article className={styles.service} key={service.name}>
                  <service.icon
                    className={styles.serviceIcon}
                    aria-hidden="true"
                    size={32}
                    strokeWidth={1.7}
                  />
                  <div>
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.work} id="work" aria-labelledby="work-title">
          <div className={styles.container}>
            <h2 className={styles.sectionTitle} id="work-title">
              Selected work
            </h2>
            <div className={styles.feature}>
              <div className={styles.featureImage}>
                <Image
                  alt={selectedWork[0].imageAlt}
                  height={900}
                  sizes="(max-width: 800px) 92vw, 55vw"
                  src={selectedWork[0].image}
                  unoptimized
                  width={1600}
                />
              </div>
              <div className={styles.featureCopy}>
                <p className={styles.eyebrow}>{selectedWork[0].category}</p>
                <h3>{selectedWork[0].name}</h3>
                <p>{selectedWork[0].description}</p>
                <Link
                  className={styles.textLink}
                  href={`/projects/${selectedWork[0].slug}`}
                >
                  Explore {selectedWork[0].name}{" "}
                  <Icon name="arrow-up-right" size={18} />
                </Link>
              </div>
            </div>
            <div className={styles.projectGrid}>
              {selectedWork.slice(1).map((project) => (
                <Link
                  className={styles.project}
                  href={`/projects/${project.slug}`}
                  key={project.slug}
                >
                  <div className={styles.projectImage}>
                    <Image
                      alt=""
                      height={900}
                      sizes="(max-width: 650px) 92vw, 45vw"
                      src={project.image}
                      unoptimized
                      width={1600}
                    />
                  </div>
                  <div className={styles.projectCaption}>
                    <div>
                      <p>{project.category}</p>
                      <h3>{project.name}</h3>
                    </div>
                    <Icon name="arrow-up-right" size={22} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section
          className={styles.process}
          id="process"
          aria-labelledby="process-title"
        >
          <div className={styles.container}>
            <h2 className={styles.sectionTitle} id="process-title">
              How it works
            </h2>
            <ol className={styles.processGrid}>
              {process.map((step, index) => (
                <li key={step.name}>
                  <span className={styles.stepNumber}>0{index + 1}</span>
                  <h3>{step.name}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          className={styles.contact}
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className={styles.container}>
            <p className={styles.eyebrow}>Start a conversation</p>
            <h2 className={styles.sectionTitle} id="contact-title">
              Have a project in mind?
            </h2>
            <p>
              {contact
                ? "Yochanan Perez handles first contact and helps establish the fit for your project."
                : "Introduction booking is being set up."}
            </p>
            {contact ? (
              <a className={styles.primaryAction} href={contact.href}>
                {contact.isBookingLink
                  ? "Book an Introduction"
                  : "Email Yochanan"}
                <Icon name="arrow-up-right" size={18} />
              </a>
            ) : null}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <Link href="/">Zakai Hamilton</Link>
          <a href="#main-content">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
