import Link from 'next/link';
import { PortfolioSchema } from '@/components/StructuredData';

// Projects page: a plain list in the same minimalist style as the home page.

type Project = {
  title: string;
  href: string;
  type: string;
  result: string;
};

const PROJECTS: Project[] = [
  {
    title: 'Social Engineering & Adversarial Obfuscation in BEC Attacks',
    href: '/project/bec-adversarial-dashboard',
    type: 'Adversarial ML',
    result: '95.4% detection accuracy',
  },
  {
    title: 'Robustness of Phishing Detection Under Adversarial Unicode Obfuscation',
    href: '/project/phishing-robustness-dashboard',
    type: 'Model evaluation',
    result: '99.8% accuracy',
  },
  {
    title: 'OCR Text Classification: DistilBERT vs Longformer-DeBERTa',
    href: '/project/ml-dashboard',
    type: 'Model benchmarking',
    result: 'F1, latency, and memory comparison',
  },
  {
    title: 'Cancer Risk Prediction Pipeline',
    href: '/project/cancer-prediction-pipeline',
    type: 'ML pipeline',
    result: '93% accuracy · 100% recall',
  },
  {
    title: 'ExForge',
    href: 'https://github.com/shahan24h/exforge',
    type: 'AI agent',
    result: 'Autonomous lead generation',
  },
  {
    title: 'MechanicBD',
    href: 'https://www.mechanicbdsyl.com/',
    type: 'Startup',
    result: 'On-demand household repair services in Bangladesh',
  },
  {
    title: 'Austin Municipal Court Analytics',
    href: '/project/municipal-court-case-analysis-austin',
    type: 'Analytics',
    result: '$263K identified savings',
  },
  {
    title: 'QSR POS Sales Dashboard',
    href: '/project/qsr-analysis',
    type: 'BI dashboard',
    result: '100% model accuracy',
  },
];

const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <PortfolioSchema />
      <main className="mx-auto w-full max-w-[1080px] px-6 pb-24 pt-16 md:px-10">
        <h1 className={`${ff} text-2xl font-semibold text-[var(--editorial-ink)] md:text-[32px] md:leading-10`}>
          Projects
        </h1>
        <p className={`${ff} mt-1 text-sm text-[var(--editorial-muted)] md:text-base`}>
          Machine learning, NLP, and data analysis work
        </p>

        <ul className="mt-12 space-y-6">
          {PROJECTS.map((p) => {
            const external = p.href.startsWith('http');
            return (
              <li key={p.title}>
                {p.href ? (
                  <Link
                    href={p.href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`${ff} text-base font-medium leading-7 text-[var(--editorial-ink)] transition-opacity hover:opacity-70 md:text-lg [text-wrap:pretty]`}
                  >
                    {p.title}
                  </Link>
                ) : (
                  <span className={`${ff} text-base font-medium leading-7 text-[var(--editorial-ink)] md:text-lg`}>
                    {p.title}
                  </span>
                )}
                <p className={`${ff} mt-0.5 text-sm leading-6 text-[var(--editorial-muted)] md:text-[15px]`}>
                  {p.type} · {p.result}
                </p>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
