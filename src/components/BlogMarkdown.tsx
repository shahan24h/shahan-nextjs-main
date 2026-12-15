// Markdown renderer for blog posts. Used by the public post page and the
// /write editor preview, so drafts look exactly like published posts.

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import type { Components } from 'react-markdown';

const mdComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mt-12 mb-5 font-serif text-4xl font-semibold leading-tight tracking-tight text-[#191919]">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-11 mb-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#191919]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 mb-3 text-xl font-bold text-[#191919]">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-6 font-serif text-[21px] leading-[1.75] text-[#292929]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-7 ml-6 list-disc space-y-3 font-serif text-[21px] leading-[1.7] text-[#292929]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-7 ml-6 list-decimal space-y-3 font-serif text-[21px] leading-[1.7] text-[#292929]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-8 border-l-4 border-[#242424] pl-5 font-serif text-2xl italic leading-relaxed text-[#4b463f]">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = !!className;
    return isBlock ? (
      <code className="mb-6 block overflow-x-auto rounded-xl border border-[#ded6c9] bg-[#fffdf8] p-5 text-sm leading-7 text-[#242424] shadow-sm">
        {children}
      </code>
    ) : (
      <code className="rounded bg-[#f0e9dc] px-1.5 py-0.5 text-[0.85em] text-[#242424]">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <div className="my-6">{children}</div>,
  table: ({ children }) => (
    <div className="my-8 overflow-x-auto rounded-2xl border border-[#ded6c9] bg-[#fffdf8] shadow-sm">
      <table className="w-full min-w-[620px] border-collapse text-left text-sm text-[#292929]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#f0e9dc] text-[#191919]">{children}</thead>,
  tbody: ({ children }) => <tbody className="divide-y divide-[#ded6c9]">{children}</tbody>,
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children }) => (
    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-[#5f5a52]">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="px-4 py-3 align-top text-sm leading-6 text-[#292929]">{children}</td>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#6b4eff] underline decoration-[#6b4eff]/30 underline-offset-4 transition-colors hover:text-[#4a34d4]"
    >
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className="font-bold text-[#191919]">{children}</strong>,
  em: ({ children }) => <em className="italic text-[#292929]">{children}</em>,
  hr: () => <hr className="my-10 border-[#ded6c9]" />,
};

export default function BlogMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={mdComponents}>
      {content}
    </ReactMarkdown>
  );
}
