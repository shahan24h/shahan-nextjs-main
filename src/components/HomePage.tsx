"use client";
import PhotoTimeline from "@/components/PhotoTimeline";
import Link from "next/link";
import { FaEnvelope, FaFileAlt, FaGithub, FaLinkedin } from "react-icons/fa";
import { SiGooglescholar } from "react-icons/si";

/* ─── Content ─────────────────────────────────────────────── */

const profileLinks = [
  { label: "Contact", href: "/contact", Icon: FaEnvelope, external: false },
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?hl=en&user=ROqm-4EAAAAJ",
    Icon: SiGooglescholar,
    external: true,
  },
  { label: "GitHub", href: "https://github.com/shahan24h", Icon: FaGithub, external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/shahan24h/", Icon: FaLinkedin, external: true },
  { label: "Resume", href: "/resume", Icon: FaFileAlt, external: false },
];

const conferencePapers = [
  {
    title:
      "Reddit Community Interventions and Cross-Platform Response: Migration and Policy-Response Discourse on Voat",
    status: "Presented at",
    venue: "IDeaS 2026",
    venueHref: "https://www.cmu.edu/ideas-social-cybersecurity/events/ideas-conferences/index.html",
    details: "Carnegie Mellon University · October 12–14, 2026",
    award: "Best Paper Award",
    preprint: "https://arxiv.org/abs/2609.05704",
  },
  {
    title:
      "Threat Amplified, Blame Restrained: LLM-Assisted Media Framing Analysis of the 2026 Bangladesh Measles Outbreak",
    status: "Accepted at",
    venue: "CSS 2026",
    venueHref: "https://computationalsocialscience.org/conferences/css-2026-santa-fe/",
    details:
      "Santa Fe, New Mexico · October 29–November 1, 2026 · Not presented due to a scheduling conflict",
    preprint: "https://arxiv.org/abs/2609.28362",
  },
  {
    title:
      "Individual and Contextual Determinants of Complete Infant Vaccination: A Comparative Study of Bangladesh and Pakistan Using the DHS, 2017–18",
    status: "Poster presented at",
    venue: "2024 Student Research Symposium",
    venueHref: "https://digitalcommons.montclair.edu/student-research-symposium/2024/poster04/36/",
    details:
      "Montclair State University · Naomi Nguyen and Shahan Ahmed · Faculty advisor: Sangeeta Parashar",
    preprint: "https://digitalcommons.montclair.edu/student-research-symposium/2024/poster04/36/",
    linkLabel: "View in Digital Commons",
  },
];

const workingPapers = [
  {
    title: "Forecasting AI: Stance Detection in Tech Leaders' Public Statements",
    note: "Working paper · In progress",
  },
];

const focusAreas = [
  "Computational Social Science",
  "Natural Language Processing & Text Classification",
  "Adversarial Machine Learning & Robustness",
  "Healthcare & Public Health Analytics",
  "Data Infrastructure for Social Research",
  "Social and Information Networks",
];

const projects = [
  {
    name: "OpenDataBD",
    desc: "An open data initiative building research infrastructure for public government data on Bangladesh. This is a philanthropic project and accepting help from volunteers.",
    href: "https://www.opendatabd.com",
    label: "Visit",
    external: true,
  },
  {
    name: "MechanicBD",
    desc: "A startup business in Bangladesh offering on-demand household repair services. Customers get a price before work starts, a certified technician visits for electrical, plumbing, and sanitation jobs, and payment is made after the fix.",
    href: "https://www.mechanicbdsyl.com/",
    label: "Visit",
    external: true,
  },
];

/* ─── Minimal type scale ──────────────────────────────────── */

const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";
const ink = "text-[var(--editorial-ink)]";
const muted = "text-[var(--editorial-muted)]";

const sectionClass = "mb-16 scroll-mt-24";
const headingClass = `${ff} mb-5 text-sm font-medium ${muted}`;
const itemTitle = `${ff} text-base font-medium leading-7 md:text-lg [text-wrap:pretty] ${ink}`;
const itemMeta = `${ff} mt-0.5 text-sm leading-6 md:text-[15px] ${muted}`;
const bodyText = `${ff} text-base leading-7 md:text-[17px] ${ink}`;
const linkClass =
  "text-[var(--editorial-accent)] underline decoration-[var(--editorial-accent)]/30 underline-offset-4 transition-opacity hover:opacity-70";
const iconLinkClass = `${muted} transition-colors hover:text-[var(--editorial-accent)]`;

const HomePage = () => {
  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <main className="mx-auto w-full max-w-[1080px] px-6 pb-24 pt-16 md:px-10">
        {/* Intro */}
        <section id="about" className={sectionClass}>
          <h1 className={`${ff} text-2xl font-semibold md:text-[32px] md:leading-10 ${ink}`}>Shahan Ahmed</h1>
          <p className={`${ff} mt-1 text-sm md:text-base ${muted}`}>
            Computational Social Science · Healthcare · Demography · World Models · Complex Systems
          </p>

          <p className={`${ff} mt-8 max-w-[860px] text-[17px] leading-8 md:text-xl md:leading-9 ${ink}`}>
            My research is in computational social science, drawing on sociology, political science,
            and social network analysis to study complex social systems and public policy. I am
            increasingly focused on integrating data from multiple sources to build multidimensional
            datasets for world models.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5">
            {profileLinks.map(({ label, href, Icon, external }) =>
              external ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={iconLinkClass}
                >
                  <Icon className="h-[22px] w-[22px]" />
                </a>
              ) : (
                <Link key={label} href={href} aria-label={label} title={label} className={iconLinkClass}>
                  <Icon className="h-[22px] w-[22px]" />
                </Link>
              )
            )}
          </div>
        </section>

        {/* Recent research work */}
        <section id="publications" className={sectionClass}>
          <h2 className={headingClass}>Recent research work</h2>
          <div className="space-y-6">
            {conferencePapers.map((paper) => (
              <article key={paper.title}>
                <h3 className={itemTitle}>{paper.title}</h3>
                {"award" in paper && (
                  <p className={`${ff} mt-1 inline-block rounded-full bg-[var(--editorial-accent)]/10 px-2.5 py-0.5 text-[13px] font-semibold text-[var(--editorial-accent)]`}>
                    {paper.award}
                  </p>
                )}
                <p className={itemMeta}>
                  {paper.status}{" "}
                  <a href={paper.venueHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {paper.venue}
                  </a>{" "}
                  · {paper.details}
                </p>
                <a
                  href={paper.preprint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ff} mt-0.5 inline-block text-sm ${linkClass}`}
                >
                  {"linkLabel" in paper ? paper.linkLabel : "Preprint"} →
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Current projects: working papers + ongoing (full list on /project) */}
        <section id="projects" className={sectionClass}>
          <h2 className={headingClass}>Current projects</h2>
          <div className="space-y-6">
            {workingPapers.map((paper) => (
              <article key={paper.title}>
                <h3 className={itemTitle}>{paper.title}</h3>
                <p className={itemMeta}>{paper.note}</p>
              </article>
            ))}
            {projects.map((project) => (
              <article key={project.name}>
                <h3 className={itemTitle}>{project.name}</h3>
                <p className={`${ff} mt-1 text-[15px] leading-6 md:text-base md:leading-7 ${muted}`}>{project.desc}</p>
                {!project.href ? null : project.external ? (
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${ff} mt-1 inline-block text-sm ${linkClass}`}
                  >
                    {project.label} →
                  </a>
                ) : (
                  <Link href={project.href} className={`${ff} mt-1 inline-block text-sm ${linkClass}`}>
                    {project.label} →
                  </Link>
                )}
              </article>
            ))}
          </div>
          <Link href="/project" className={`${ff} mt-8 inline-block text-sm ${linkClass}`}>
            See all projects →
          </Link>
        </section>

        {/* Photos: timeline by year */}
        <PhotoTimeline />

        {/* Research interests */}
        <section id="research" className={sectionClass}>
          <h2 className={headingClass}>Research interests</h2>
          <ul className="space-y-1.5">
            {focusAreas.map((area) => (
              <li key={area} className={bodyText}>
                {area}
              </li>
            ))}
          </ul>
        </section>

      </main>
    </div>
  );
};

export default HomePage;
