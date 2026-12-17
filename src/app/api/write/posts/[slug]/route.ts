import { NextRequest, NextResponse } from 'next/server';
import { isValidSlug, parsePost, serializePost, validatePostInput } from '@/lib/blogFormat';
import { GitHubError, deletePostFile, isAuthed, isSameOrigin, readPostFile, writePostFile } from '@/lib/blogEditor';
import { isPlaceholderSlug } from '@/lib/blogShared';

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

// Create or update a post. Body: { title, excerpt, tags, date, content, draft, sha?, previousSlug?, previousSha?, wasPublished? }
// previousSlug: a placeholder-named draft (post-YYYYMMDD-HHMMSS) being moved to its real address.
export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  if (!isAuthed(request)) return NextResponse.json({ message: 'Your session expired. Please sign in again.' }, { status: 401 });

  const { slug } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const checked = validatePostInput({ ...(body || {}), slug });
  if ('error' in checked) return NextResponse.json({ message: checked.error }, { status: 400 });

  const isSha = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{40}$/.test(v);
  const sha = isSha(body?.sha) ? body.sha : undefined;
  const { post } = checked;

  const prev = typeof body?.previousSlug === 'string' ? body.previousSlug : '';
  const moving = Boolean(prev && prev !== post.slug && isPlaceholderSlug(prev) && isSha(body?.previousSha));
  if (prev && !moving) return NextResponse.json({ message: 'This post can no longer be renamed.' }, { status: 400 });

  // Commit messages starting "Blog draft:" don't trigger a site rebuild (see vercel.json),
  // so unpublishing uses its own wording to make sure the live site updates.
  const kind = !post.draft ? 'Blog post' : body?.wasPublished === true ? 'Blog unpublish' : 'Blog draft';
  const message = `${kind}: ${post.title}`.replace(/[\r\n]+/g, ' ').slice(0, 120);

  try {
    // Remove the old draft copy first, so the publish commit is the newest one and triggers the rebuild.
    if (moving) {
      await deletePostFile(prev, body!.previousSha as string, `Blog draft: renamed ${prev} to ${post.slug}`);
    }
    const saved = await writePostFile(post.slug, serializePost(post), message, moving ? undefined : sha);
    return NextResponse.json({ success: true, slug: post.slug, sha: saved.sha, draft: post.draft, title: post.title });
  } catch (e) {
    return fail(e);
  }
}
