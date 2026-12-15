import { FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa';
import CalBooking from '@/components/CalBooking';

const featureSettings = "[font-feature-settings:'cv02','cv03','cv04','cv11']";

const iconLinkClass = 'text-[var(--editorial-muted)] transition-colors hover:text-[var(--editorial-accent)]';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <div className="mx-auto max-w-[800px] px-5 pb-16 pt-14 md:px-0">
        <h1
          className={`mb-1 font-sans text-[32px] font-bold leading-[40px] text-[var(--editorial-ink)] ${featureSettings}`}
        >
          Contact
        </h1>
        <p
          className={`font-sans text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--editorial-muted)] ${featureSettings}`}
        >
          New York, USA
        </p>
      </div>

      <main className="mx-auto max-w-[800px] px-5 pb-24 md:px-0">
        <section className="mb-16">
          <p className={`mb-6 font-sans text-xl leading-8 text-[var(--editorial-ink)] ${featureSettings}`}>
            Have a question or want to work together? Email me, or book a short call below.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="mailto:shahan24h@gmail.com" aria-label="Email" title="shahan24h@gmail.com" className={iconLinkClass}>
              <FaEnvelope className="h-[22px] w-[22px]" />
            </a>
            <a href="https://github.com/shahan24h" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className={iconLinkClass}>
              <FaGithub className="h-[22px] w-[22px]" />
            </a>
            <a href="https://www.linkedin.com/in/shahan24h/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className={iconLinkClass}>
              <FaLinkedin className="h-[22px] w-[22px]" />
            </a>
          </div>
        </section>

        <hr className="mb-16 border-t border-[var(--editorial-border)]" />

        <section id="book" className="scroll-mt-24">
          <h2
            className={`mb-2 font-sans text-2xl font-semibold leading-8 text-[var(--editorial-ink)] ${featureSettings}`}
          >
            Book a Brief Talk
          </h2>
          <p className={`mb-8 font-sans text-base leading-7 text-[var(--editorial-muted)] ${featureSettings}`}>
            Pick an open day and time for a short conversation about research, collaboration, or a project.
          </p>
          <CalBooking />
        </section>
      </main>
    </div>
  );
}
