import { NextRequest, NextResponse } from 'next/server';
import { isValidSlug, parsePost, serializePost, validatePostInput } from '@/lib/blogFormat';
import { GitHubError, isAuthed, isSameOrigin, readPostFile, writePostFile } from '@/lib/blogEditor';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ slug: string }> };

function fail(e: unknown) {
  const err = e instanceof GitHubError ? e : new GitHubError(500, 'Something went wrong.');
  if (!(e instanceof GitHubError)) console.error('Blog editor error:', e);
  return NextResponse.json({ message: err.message }, { status: err.status });
}

// Load one post for editing.
export async function GET(request: NextRequest, { params }: Ctx) {
  if (!isAuthed(request)) return NextResponse.json({ message: 'Please sign in.' }, { status: 401 });
  const { slug } = await params;
  if (!isValidSlug(slug)) return NextResponse.json({ message: 'Not found.' }, { status: 404 });
  try {
    const file = await readPostFile(slug);
    const post = file ? parsePost(slug, file.text) : null;
    if (!file || !post) return NextResponse.json({ message: 'Not found.' }, { status: 404 });
    return NextResponse.json(
      {
        slug,
        sha: file.sha,
        title: post.title,
        excerpt: post.excerpt,
        tags: post.tags,
        date: post.publishDate,
        draft: post.draft,
        content: post.content,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (e) {
    return fail(e);
  }
}

// Create or update a post. Body: { title, excerpt, tags, date, content, draft, sha? }
export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  if (!isAuthed(request)) return NextResponse.json({ message: 'Your session expired. Please sign in again.' }, { status: 401 });

  const { slug } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const checked = validatePostInput({ ...(body || {}), slug });
  if ('error' in checked) return NextResponse.json({ message: checked.error }, { status: 400 });

  const sha = typeof body?.sha === 'string' && /^[0-9a-f]{40}$/.test(body.sha) ? body.sha : undefined;
  const { post } = checked;
  const message = `${post.draft ? 'Blog draft' : 'Blog post'}: ${post.title}`.replace(/[\r\n]+/g, ' ').slice(0, 120);

  try {
    const saved = await writePostFile(post.slug, serializePost(post), message, sha);
    return NextResponse.json({ success: true, slug: post.slug, sha: saved.sha, draft: post.draft });
  } catch (e) {
    return fail(e);
  }
}
