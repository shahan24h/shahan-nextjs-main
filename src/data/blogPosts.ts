// The public blog reads posts from Markdown files in content/blog/.
// New posts are written at /write and saved there through GitHub.

import fs from 'node:fs';
import path from 'node:path';
import { BLOG_DIR, parsePost, type BlogPost } from '@/lib/blogFormat';

export type { BlogPost };

function loadPosts(): BlogPost[] {
  const dir = path.join(process.cwd(), BLOG_DIR);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  } catch {
    return [];
  }
  return files
    .map((file) => parsePost(file.replace(/\.md$/, ''), fs.readFileSync(path.join(dir, file), 'utf8')))
    .filter((p): p is BlogPost => p !== null && !p.draft);
}

export function getAllBlogPosts() {
  return loadPosts().sort((a, b) => {
    const bDate = new Date(b.publishDate || b.createdAt).getTime();
    const aDate = new Date(a.publishDate || a.createdAt).getTime();
    return bDate - aDate || b.slug.localeCompare(a.slug);
  });
}

export function getBlogPostBySlug(slug: string) {
  return loadPosts().find((post) => post.slug === slug) ?? null;
}

export function getAllBlogTags() {
  return Array.from(new Set(loadPosts().flatMap((post) => post.tags))).sort();
}
