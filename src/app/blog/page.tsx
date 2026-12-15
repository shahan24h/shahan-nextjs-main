import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { getAllBlogPosts } from '@/data/blogPosts';

export const metadata = {
  title: 'Blog | Shahan Ahmed',
  description: 'Technical walkthroughs, research digests, and perspectives on ML engineering, NLP, and healthcare AI.',
};

const OLD_OCR_TITLE = 'From BERT to Linear SVM to Pegasos: Building a High-Recall OCR Document Classifier';
const UPDATED_OCR_TITLE = 'The Role of Model Selection';

function getDisplayTitle(title: string) {
  return title === OLD_OCR_TITLE ? UPDATED_OCR_TITLE : title;
}

// Shared with the home page so the blog matches its typography.
const linkClass =
  'text-[var(--editorial-accent)] underline decoration-[var(--editorial-accent)]/40 underline-offset-4 transition-opacity hover:opacity-70';

const featureSettings = "[font-feature-settings:'cv02','cv03','cv04','cv11']";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag: activeTag } = await searchParams;
  const posts = getAllBlogPosts();
  const filtered = activeTag ? posts.filter((p) => p.tags.includes(activeTag)) : posts;

  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <main className={`mx-auto w-full max-w-[1080px] px-6 pb-24 pt-12 font-sans md:px-10 ${featureSettings}`}>
        {/* Heading kept for screen readers and search engines only. */}
        <h1 className="sr-only">Blog</h1>
        {activeTag && (
          <p className="mb-6 text-[15px] text-[var(--editorial-muted)]">
            Tagged &ldquo;{activeTag}&rdquo; &middot;{' '}
            <Link href="/blog" className={linkClass}>
              All posts
            </Link>
          </p>
        )}

        {filtered.length === 0 ? (
          <p className="text-[17px] text-[var(--editorial-muted)]">No posts yet.</p>
        ) : (
          <ul>
            {filtered.map((post) => {
              const date = parseISO(post.publishDate || post.createdAt);
              return (
                <li key={post._id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col gap-0 py-1.5 sm:flex-row sm:py-0.5 sm:items-baseline sm:justify-between sm:gap-8"
                  >
                    <span className="text-[17px] leading-7 text-[var(--editorial-ink)] [text-wrap:pretty] transition-colors group-hover:text-[var(--editorial-accent)]">
                      {getDisplayTitle(post.title)}
                    </span>
                    <time
                      dateTime={format(date, 'yyyy-MM-dd')}
                      className="shrink-0 text-[14px] tabular-nums text-[var(--editorial-muted)]"
                    >
                      {format(date, 'MMM d, yyyy')}
                    </time>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
