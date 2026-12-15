import { NextRequest, NextResponse } from 'next/server';
import { parsePost } from '@/lib/blogFormat';
import { GitHubError, isAuthed, listPostFiles, readPostFile } from '@/lib/blogEditor';

export const dynamic = 'force-dynamic';

// List every post (published and drafts) for the editor sidebar.
export async function GET(request: NextRequest) {
  if (!isAuthed(request)) return NextResponse.json({ message: 'Please sign in.' }, { status: 401 });
  try {
    const files = await listPostFiles();
    const posts = await Promise.all(
      files.map(async ({ slug }) => {
        const file = await readPostFile(slug);
        const post = file ? parsePost(slug, file.text) : null;
        return post ? { slug, title: post.title, date: post.publishDate, draft: post.draft } : null;
      })
    );
    const list = posts.filter(Boolean).sort((a, b) => (a!.date < b!.date ? 1 : -1));
    return NextResponse.json({ posts: list }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    const err = e instanceof GitHubError ? e : new GitHubError(500, 'Could not load posts.');
    return NextResponse.json({ message: err.message }, { status: err.status });
  }
}
