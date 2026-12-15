import { NextRequest, NextResponse } from 'next/server';
import { editorConfig, isAuthed } from '@/lib/blogEditor';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const config = editorConfig();
  return NextResponse.json(
    { authed: isAuthed(request), ready: config.hasPassword, github: config.hasGithub },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
