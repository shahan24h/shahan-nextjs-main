// Server-only helpers for the /write blog editor:
// password login (signed cookie) and saving posts to GitHub.
//
// Vercel environment variables:
//   BLOG_EDITOR_PASSWORD  required — the password you type at /write
//   GITHUB_TOKEN          required — fine-grained token with "Contents: read & write" on the repo
//   GITHUB_REPO           optional — defaults to shahan24h/shahan-nextjs-main
//   GITHUB_BRANCH         optional — defaults to main

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { BLOG_DIR, isValidSlug } from './blogFormat';

export const SESSION_COOKIE = 'blog_editor';
export const SESSION_HOURS = 12;

const REPO = process.env.GITHUB_REPO || 'shahan24h/shahan-nextjs-main';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const API = process.env.GITHUB_API_URL || 'https://api.github.com';

export function editorConfig() {
  return {
    hasPassword: Boolean(process.env.BLOG_EDITOR_PASSWORD),
    hasGithub: Boolean(process.env.GITHUB_TOKEN),
    repo: REPO,
    branch: BRANCH,
  };
}

// Changing the password signs everyone out, because the key depends on it.
function sessionKey() {
  const password = process.env.BLOG_EDITOR_PASSWORD || '';
  return createHash('sha256').update(`blog-editor:${password}:${process.env.SECRET_KEY_ACCESS_TOKEN || ''}`).digest();
}

function sign(value: string) {
  return createHmac('sha256', sessionKey()).update(value).digest('base64url');
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: unknown) {
  const expected = process.env.BLOG_EDITOR_PASSWORD;
  if (!expected || typeof input !== 'string') return false;
  // Compare fixed-length digests so the check takes the same time for any input.
  const a = createHash('sha256').update(input).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export function createSessionValue() {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  return `${expires}.${sign(String(expires))}`;
}

export function isAuthed(request: NextRequest) {
  if (!process.env.BLOG_EDITOR_PASSWORD) return false;
  const value = request.cookies.get(SESSION_COOKIE)?.value;
  if (!value) return false;
  const [expires, signature] = value.split('.');
  if (!expires || !signature || !safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

/** Block cross-site form posts: mutating requests must come from this site. */
export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
};

// ── GitHub ──────────────────────────────────────────────────────────

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function gh(path: string, init: RequestInit = {}) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new GitHubError(503, 'GITHUB_TOKEN is not set on the server.');
  const res = await fetch(`${API}/repos/${REPO}/contents/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'shahanahmed-blog-editor',
      ...(init.headers || {}),
    },
  });
  return res;
}

export interface RepoFile {
  slug: string;
  sha: string;
  text: string;
}

export async function listPostFiles(): Promise<{ slug: string; sha: string }[]> {
  const res = await gh(`${BLOG_DIR}?ref=${encodeURIComponent(BRANCH)}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new GitHubError(502, `GitHub returned ${res.status} while listing posts.`);
  const items = (await res.json()) as { name: string; sha: string; type: string }[];
  return items
    .filter((i) => i.type === 'file' && i.name.endsWith('.md'))
    .map((i) => ({ slug: i.name.replace(/\.md$/, ''), sha: i.sha }))
    .filter((i) => isValidSlug(i.slug));
}

export async function readPostFile(slug: string): Promise<RepoFile | null> {
  if (!isValidSlug(slug)) return null;
  const res = await gh(`${BLOG_DIR}/${slug}.md?ref=${encodeURIComponent(BRANCH)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(502, `GitHub returned ${res.status} while reading the post.`);
  const data = (await res.json()) as { sha: string; content: string; encoding: string };
  const text = Buffer.from(data.content, data.encoding === 'base64' ? 'base64' : 'utf8').toString('utf8');
  return { slug, sha: data.sha, text };
}

/** Create or update a post file. `sha` must be the current one when updating. */
export async function writePostFile(slug: string, text: string, message: string, sha?: string) {
  if (!isValidSlug(slug)) throw new GitHubError(400, 'Invalid post URL name.');
  const res = await gh(`${BLOG_DIR}/${slug}.md`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      content: Buffer.from(text, 'utf8').toString('base64'),
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (res.status === 409 || res.status === 422) {
    throw new GitHubError(409, sha
      ? 'This post changed since you opened it. Reload it and try again.'
      : 'A post with this URL name already exists. Choose another URL name.');
  }
  if (res.status === 401 || res.status === 403) {
    throw new GitHubError(502, 'GitHub refused the save. Check that GITHUB_TOKEN has write access to the repository.');
  }
  if (!res.ok) throw new GitHubError(502, `GitHub returned ${res.status} while saving.`);
  const data = (await res.json()) as { content: { sha: string } };
  return { sha: data.content.sha };
}

/** Delete a post file (used when a draft gets its final web address). */
export async function deletePostFile(slug: string, sha: string, message: string) {
  if (!isValidSlug(slug)) throw new GitHubError(400, 'Invalid post URL name.');
  const res = await gh(`${BLOG_DIR}/${slug}.md`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sha, branch: BRANCH }),
  });
  if (res.status === 404) return;
  if (!res.ok) throw new GitHubError(502, 'Saved, but the old draft copy could not be removed.');
}
