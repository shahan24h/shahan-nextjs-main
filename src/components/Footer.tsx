'use client';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[var(--editorial-bg)]">
      <div className="mx-auto flex w-full max-w-[1080px] flex-col items-start justify-between gap-3 px-6 pb-12 pt-6 md:flex-row md:items-center md:px-10">
        <p className="font-sans text-[13px] text-[var(--editorial-muted)]">
          &copy; {currentYear} Shahan Ahmed
        </p>
        <div className="flex gap-x-5 font-sans text-[13px]">
          <a
            href="https://scholar.google.com/citations?hl=en&user=ROqm-4EAAAAJ"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--editorial-muted)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[var(--editorial-ink)] hover:decoration-current"
          >
            Google Scholar
          </a>
          <a
            href="https://github.com/shahan24h"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--editorial-muted)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[var(--editorial-ink)] hover:decoration-current"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/shahan24h/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--editorial-muted)] underline decoration-transparent underline-offset-4 transition-colors hover:text-[var(--editorial-ink)] hover:decoration-current"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
