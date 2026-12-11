"use client";
import PhotoStack from "@/components/PhotoStack";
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
];

const workingPapers = [
  {
    title:
      "Reddit Community Interventions and Cross-Platform Response: Migration and Policy-Response Discourse on Voat",
    note: "Full paper in progress · Extended version of the IDeaS 2026 paper",
  },
  {
    title: "How AI CEOs Talk About the Future: Stance in Public Predictions on AI",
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

const studies = [
  {
    title: "Social Engineering & Adversarial Obfuscation in BEC Attacks",
    meta: "2026 · 95.4% detection accuracy",
    desc: "A character-level classifier flagging Business Email Compromise attempts obfuscated with Unicode homoglyphs and zero-width characters.",
    href: "/project/bec-adversarial-dashboard",
  },
  {
    title: "Robustness of Phishing Detection Under Adversarial Unicode Obfuscation",
    meta: "2026 · 99.8% accuracy",
    desc: "An evaluation of a TF-IDF and logistic regression classifier's robustness to adversarially obfuscated phishing emails at test time.",
    href: "/project/phishing-robustness-dashboard",
  },
  {
    title: "OCR Text Classification: DistilBERT vs Longformer-DeBERTa",
    meta: "2026 · Model Benchmarking",
    desc: "A comparison of transformer architectures on OCR-extracted document classification by F1 score, latency, and memory footprint.",
    href: "/project/ml-dashboard",
  },
];

const projects = [
  {
    name: "OpenDataBD",
    desc: "An open data initiative building research infrastructure for public government data on Bangladesh. This is a philanthropic project and accepting help from volunteers.",
    href: "https://www.opendatabd.com",
    label: "Visit",
    external: true,
  },
];

const researchPublications = [
  {
    title:
      "Individual and Contextual Determinants of Complete Infant Vaccination: A Comparative Study of Bangladesh and Pakistan Using the DHS, 2017–18",
    authors: "Naomi Nguyen and Shahan Ahmed",
    venue: "2024 Student Research Symposium · Montclair State University",
    type: "Poster presentation",
    advisor: "Sangeeta Parashar",
    href: "https://digitalcommons.montclair.edu/student-research-symposium/2024/poster04/36/",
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
            Computational Social Science · Data-Centric AI and World Models · Complex Systems
          </p>

          <p className={`${ff} mt-8 max-w-[860px] text-[17px] leading-8 md:text-xl md:leading-9 ${ink}`}>
            My research draws on sociology, political science, computational social science, and social
            network analysis to study complex social systems and public policy. I am increasingly focused
            on integrating data from multiple sources to develop multidimensional datasets for world models.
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

        {/* Conference papers */}
        <section id="research" className={sectionClass}>
          <h2 className={headingClass}>Conference papers</h2>
          <div className="space-y-6">
            {conferencePapers.map((paper) => (
              <article key={paper.title}>
                <h3 className={itemTitle}>{paper.title}</h3>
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
                  Preprint →
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Working papers */}
        <section className={sectionClass}>
          <h2 className={headingClass}>Current working papers</h2>
          <div className="space-y-5">
            {workingPapers.map((paper) => (
              <article key={paper.title}>
                <h3 className={itemTitle}>{paper.title}</h3>
                <p className={itemMeta}>{paper.note}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Photos: one stack, click to browse all */}
        <PhotoStack />

        {/* Research interests */}
        <section className={sectionClass}>
          <h2 className={headingClass}>Research interests</h2>
          <ul className="space-y-1.5">
            {focusAreas.map((area) => (
              <li key={area} className={bodyText}>
                {area}
              </li>
            ))}
          </ul>
        </section>


        {/* Projects: ongoing + recent */}
        <section id="projects" className={sectionClass}>
          <h2 className={headingClass}>Ongoing projects</h2>
          <div className="space-y-5">
            {projects.map((project) => (
              <article key={project.name}>
                <h3 className={itemTitle}>{project.name}</h3>
                <p className={`${ff} mt-1 text-[15px] leading-6 md:text-base md:leading-7 ${muted}`}>{project.desc}</p>
                {project.external ? (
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
          <h3 className={`${headingClass} mt-16`}>Recent projects</h3>
          <div className="space-y-7">
            {studies.map((study) => (
              <article key={study.title}>
                <h3 className={itemTitle}>{study.title}</h3>
                <p className={itemMeta}>{study.meta}</p>
                <p className={`${ff} mt-1.5 text-[15px] leading-6 md:text-base md:leading-7 ${muted}`}>{study.desc}</p>
                <Link href={study.href} className={`${ff} mt-1 inline-block text-sm ${linkClass}`}>
                  View results →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Publications */}
        <section id="publications" className="scroll-mt-24">
          <h2 className={headingClass}>Publications &amp; presentations</h2>
          <div className="space-y-6">
            {researchPublications.map((publication) => (
              <article key={publication.href}>
                <h3 className={itemTitle}>{publication.title}</h3>
                <p className={itemMeta}>
                  {publication.authors} · {publication.venue}
                </p>
                <p className={`${ff} text-sm leading-6 ${muted}`}>
                  {publication.type} · Faculty advisor: {publication.advisor}
                </p>
                <a
                  href={publication.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ff} mt-0.5 inline-block text-sm ${linkClass}`}
                >
                  View in Digital Commons →
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
