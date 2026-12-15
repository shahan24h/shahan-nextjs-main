import { NextRequest, NextResponse } from 'next/server';
import {
  checkPassword,
  createSessionValue,
  editorConfig,
  isSameOrigin,
  SESSION_COOKIE,
  SESSION_HOURS,
  sessionCookieOptions,
} from '@/lib/blogEditor';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  if (!editorConfig().hasPassword) {
    return NextResponse.json({ message: 'The editor is not set up yet (BLOG_EDITOR_PASSWORD is missing).' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  if (!checkPassword((body as { password?: unknown }).password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return NextResponse.json({ message: 'Wrong password.' }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, createSessionValue(), { ...sessionCookieOptions, maxAge: SESSION_HOURS * 3600 });
  return res;
}
