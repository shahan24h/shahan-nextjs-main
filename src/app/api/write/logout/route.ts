import { NextRequest, NextResponse } from 'next/server';
import { isSameOrigin, SESSION_COOKIE, sessionCookieOptions } from '@/lib/blogEditor';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
