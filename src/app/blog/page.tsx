import Link from 'next/link';
import { format, parseISO } from 'date-fns';
import { getAllBlogPosts, getAllBlogTags } from '@/data/blogPosts';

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
  const allTags = getAllBlogTags();
  const filtered = activeTag ? posts.filter((p) => p.tags.includes(activeTag)) : posts;

  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <div className="mx-auto max-w-[800px] px-5 pb-16 pt-14 md:px-0">
        <h1
          className={`mb-1 font-sans text-[32px] font-bold leading-[40px] text-[var(--editorial-ink)] ${featureSettings}`}
        >
          Blog
        </h1>
        <p
          className={`font-sans text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--editorial-muted)] ${featureSettings}`}
        >
          Research &amp; Technical Writing
        </p>
      </div>

      <main className="mx-auto max-w-[800px] px-5 pb-24 md:px-0">
        <section className="mb-16">
          <p className={`mb-6 font-sans text-xl leading-8 text-[var(--editorial-ink)] ${featureSettings}`}>
            A working notebook for applied machine learning, OCR document intelligence, healthcare
            analytics, data cleaning, and research systems: what worked, what failed, and what the
            data showed.
          </p>
          <p className={`font-sans text-sm text-[var(--editorial-muted)] ${featureSettings}`}>
            {posts.length} articles &middot; {allTags.length} topics
          </p>
        </section>

        <hr className="mb-16 border-t border-[var(--editorial-border)]" />

        <section className="mb-16">
          <h2
            className={`mb-6 font-sans text-2xl font-semibold leading-8 text-[var(--editorial-ink)] ${featureSettings}`}
          >
            {activeTag ? activeTag : 'All Articles'}
          </h2>

          {filtered.length === 0 ? (
            <p className={`font-sans text-lg leading-7 text-[var(--editorial-muted)] ${featureSettings}`}>
              No articles in this topic.{' '}
              <Link href="/blog" className={linkClass}>
                View all articles
              </Link>
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              {filtered.map((post) => (
                <article key={post._id}>
                  <h3
                    className={`mb-1 font-sans text-xl font-bold text-[var(--editorial-ink)] ${featureSettings}`}
                  >
                    <Link href={`/blog/${post.slug}`} className="transition-opacity hover:opacity-70">
                      {getDisplayTitle(post.title)}
                    </Link>
                  </h3>

                  <div
                    className={`font-sans text-[13px] text-[var(--editorial-muted)] ${featureSettings}`}
                  >
                    {format(parseISO(post.publishDate || post.createdAt), 'MMMM d, yyyy')}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {allTags.length > 0 && (
          <>
            <hr className="mb-16 border-t border-[var(--editorial-border)]" />
            <section>
              <h2
                className={`mb-6 font-sans text-2xl font-semibold leading-8 text-[var(--editorial-ink)] ${featureSettings}`}
              >
                Topics
              </h2>
              <div className={`flex flex-wrap gap-x-4 gap-y-2 font-sans text-sm ${featureSettings}`}>
                <Link
                  href="/blog"
                  className={!activeTag ? 'font-semibold text-[var(--editorial-ink)]' : linkClass}
                >
                  All
                </Link>
                {allTags.map((t) => (
                  <span key={t} className="flex items-center gap-4">
                    <span className="text-[var(--editorial-border)]">&bull;</span>
                    <Link
                      href={activeTag === t ? '/blog' : `/blog?tag=${encodeURIComponent(t)}`}
                      className={activeTag === t ? 'font-semibold text-[var(--editorial-ink)]' : linkClass}
                    >
                      {t}
                    </Link>
                  </span>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
