'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  Loader2,
  LogOut,
  PenLine,
  Plus,
  Quote,
  Sigma,
} from 'lucide-react';
import BlogMarkdown from '@/components/BlogMarkdown';
import { LIMITS, fallbackSlug, isPlaceholderSlug, slugify } from '@/lib/blogShared';

// Private editor at /write. Posts are saved as Markdown files on GitHub
// (content/blog/<slug>.md); Vercel redeploys and the post goes live.

type Session = { authed: boolean; ready: boolean; github: boolean };
type ListItem = { slug: string; title: string; date: string; draft: boolean };
type Draft = {
  slug: string;
  sha?: string;
  title: string;
  excerpt: string;
  tags: string;
  date: string;
  content: string;
  draft: boolean;
};

const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";
const LOCAL_KEY = 'blog-editor-unsaved';
const AUTOSAVE_MS = 8000; // save a draft this long after you stop typing
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const blank = (): Draft => ({ slug: '', title: '', excerpt: '', tags: '', date: today(), content: '', draft: true });

const field =
  'w-full rounded-md border border-[var(--editorial-border)] bg-[var(--editorial-card)] px-3 py-2 text-[15px] text-[var(--editorial-ink)] placeholder:text-[var(--editorial-soft)] focus:border-[var(--editorial-accent)] focus:outline-none';

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `Request failed (${res.status})`), { status: res.status });
  return data as T;
}

export default function WritePage() {
  const [session, setSession] = useState<Session | null>(null);

  const loadSession = useCallback(async () => {
    try {
      setSession(await api<Session>('/api/write/session'));
    } catch {
      setSession({ authed: false, ready: false, github: false });
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  if (!session) {
    return (
      <Shell>
        <Loader2 className="h-5 w-5 animate-spin text-[var(--editorial-muted)]" />
      </Shell>
    );
  }
  if (!session.ready) return <NotSetUp />;
  if (!session.authed) return <Login onDone={loadSession} />;
  return <Editor github={session.github} onSignOut={loadSession} />;
}

function Shell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <main className={`mx-auto w-full ${wide ? 'max-w-[1400px]' : 'max-w-[520px]'} px-6 pb-24 pt-14 md:px-10 ${ff}`}>
        {children}
      </main>
    </div>
  );
}

function NotSetUp() {
  return (
    <Shell>
      <h1 className="!font-sans text-2xl font-semibold text-[var(--editorial-ink)]">Write</h1>
      <p className="mt-3 text-[15px] leading-7 text-[var(--editorial-muted)]">
        The editor isn&apos;t set up yet. Add <code>BLOG_EDITOR_PASSWORD</code> and <code>GITHUB_TOKEN</code> in your
        Vercel project&apos;s Environment Variables, then redeploy.
      </p>
    </Shell>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/write/login', { method: 'POST', body: JSON.stringify({ password }) });
      setPassword('');
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <h1 className="!font-sans text-2xl font-semibold text-[var(--editorial-ink)]">Write</h1>
      <p className="mt-1 text-sm text-[var(--editorial-muted)]">Sign in to write and publish blog posts.</p>
      <form onSubmit={submit} className="mt-8 space-y-3">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Editor password"
          aria-label="Editor password"
          autoComplete="current-password"
          autoFocus
          required
          className={field}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--editorial-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--editorial-bg)] hover:opacity-85 disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>
    </Shell>
  );
}

function Editor({ github, onSignOut }: { github: boolean; onSignOut: () => void }) {
  const [posts, setPosts] = useState<ListItem[] | null>(null);
  const [listError, setListError] = useState('');
  const [doc, setDoc] = useState<Draft>(blank);
  const [saved, setSaved] = useState<string>(JSON.stringify(blank()));
  const [busy, setBusy] = useState<'' | 'load' | 'draft' | 'publish' | 'auto'>('');
  const [autoSavedAt, setAutoSavedAt] = useState<string>('');
  const [autoError, setAutoError] = useState('');
  const placeholder = useRef(fallbackSlug());
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string; link?: string } | null>(null);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const textRef = useRef<HTMLTextAreaElement>(null);

  const isExisting = Boolean(doc.sha);
  const dirty = JSON.stringify(doc) !== saved;
  // New posts take their web address from the title; a title with no English letters (or no
  // title yet) gets a dated address. A dated draft is renamed from its title when first published.
  const titleSlug = slugify(doc.title);
  const slug = isExisting ? doc.slug : doc.slug || titleSlug || placeholder.current;
  const publishSlug = isExisting && doc.draft && isPlaceholderSlug(doc.slug) && titleSlug ? titleSlug : slug;
  const words = useMemo(() => (doc.content.trim() ? doc.content.trim().split(/\s+/).length : 0), [doc.content]);

  const loadList = useCallback(async () => {
    setListError('');
    try {
      const data = await api<{ posts: ListItem[] }>('/api/write/posts');
      setPosts(data.posts);
    } catch (err) {
      setListError((err as Error).message);
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    loadList();
    // Restore unsaved work from this browser, if any.
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const restored = JSON.parse(raw) as Draft;
        if (restored && typeof restored.content === 'string' && (restored.title || restored.content)) {
          setDoc(restored);
          setNotice({ kind: 'ok', text: 'Restored unsaved work from this browser.' });
        }
      }
    } catch {
      /* storage unavailable */
    }
  }, [loadList]);

  // Keep a local copy while typing, and warn before leaving with unsaved changes.
  useEffect(() => {
    try {
      if (dirty) localStorage.setItem(LOCAL_KEY, JSON.stringify(doc));
      else localStorage.removeItem(LOCAL_KEY);
    } catch {
      /* ignore */
    }
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [doc, dirty]);

  const set = (patch: Partial<Draft>) => {
    setAutoError('');
    setDoc((d) => ({ ...d, ...patch }));
  };

  const confirmDiscard = () => !dirty || window.confirm('You have unsaved changes. Discard them?');

  const newPost = () => {
    if (!confirmDiscard()) return;
    const b = blank();
    placeholder.current = fallbackSlug();
    setDoc(b);
    setSaved(JSON.stringify(b));
    setNotice(null);
    setAutoSavedAt('');
    setAutoError('');
  };

  const openPost = async (s: string) => {
    if (!confirmDiscard()) return;
    setBusy('load');
    setNotice(null);
    try {
      const p = await api<{
        slug: string;
        sha: string;
        title: string;
        excerpt: string;
        tags: string[];
        date: string;
        draft: boolean;
        content: string;
      }>(`/api/write/posts/${s}`);
      const loaded: Draft = { ...p, tags: p.tags.join(', ') };
      setDoc(loaded);
      setSaved(JSON.stringify(loaded));
      setAutoSavedAt('');
      setAutoError('');
    } catch (err) {
      setNotice({ kind: 'error', text: (err as Error).message });
    } finally {
      setBusy('');
    }
  };

  const save = async (publish: boolean, auto = false) => {
    if (publish && !doc.title.trim()) {
      setNotice({ kind: 'error', text: 'Add a title before publishing. Drafts can be saved without one.' });
      return;
    }
    if (publish && !doc.content.trim()) {
      setNotice({ kind: 'error', text: 'Write something before publishing.' });
      return;
    }
    const snapshot = doc;
    const target = publish ? publishSlug : slug;
    const moving = target !== snapshot.slug && Boolean(snapshot.sha);
    setBusy(auto ? 'auto' : publish ? 'publish' : 'draft');
    if (!auto) setNotice(null);
    try {
      const res = await api<{ sha: string; slug: string; title: string }>(`/api/write/posts/${target}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: snapshot.title,
          excerpt: snapshot.excerpt,
          tags: snapshot.tags.split(',').map((t) => t.trim()).filter(Boolean),
          date: snapshot.date,
          content: snapshot.content,
          draft: !publish,
          wasPublished: Boolean(snapshot.sha) && !snapshot.draft,
          ...(moving ? { previousSlug: snapshot.slug, previousSha: snapshot.sha } : { sha: snapshot.sha }),
        }),
      });
      const stamp = { slug: res.slug, sha: res.sha, draft: !publish };
      // Keep anything typed while the save was in flight.
      setDoc((d) => ({ ...d, ...stamp }));
      setSaved(JSON.stringify({ ...snapshot, ...stamp }));
      setAutoError('');
      if (auto) {
        setAutoSavedAt(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      } else {
        setNotice(
          publish
            ? { kind: 'ok', text: 'Published. It will be live in about a minute, after the site redeploys.', link: `/blog/${res.slug}` }
            : { kind: 'ok', text: 'Draft saved. Drafts are not shown on the blog.' }
        );
      }
      loadList();
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 401) onSignOut();
      if (auto) setAutoError(e.message);
      else setNotice({ kind: 'error', text: e.message });
    } finally {
      setBusy('');
    }
  };

  // Auto-save drafts a few seconds after you stop typing. Published posts are never
  // auto-saved (that would change the live post); they keep a copy in this browser instead.
  const canAutoSave = github && dirty && doc.draft && Boolean(doc.title.trim() || doc.content.trim()) && !autoError;
  useEffect(() => {
    if (!canAutoSave || busy) return;
    const t = window.setTimeout(() => save(false, true), AUTOSAVE_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, canAutoSave, busy]);

  const signOut = async () => {
    if (!confirmDiscard()) return;
    await api('/api/write/logout', { method: 'POST' }).catch(() => {});
    onSignOut();
  };

  // Wrap or insert Markdown around the selected text.
  const format = (before: string, after = '', placeholder = 'text', linePrefix = false) => {
    const el = textRef.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const selected = value.slice(a, b) || placeholder;
    let insert: string;
    if (linePrefix) {
      insert = selected
        .split('\n')
        .map((l) => `${before}${l}`)
        .join('\n');
      const needsBreak = a > 0 && value[a - 1] !== '\n';
      insert = (needsBreak ? '\n' : '') + insert;
    } else {
      insert = `${before}${selected}${after}`;
    }
    const content = value.slice(0, a) + insert + value.slice(b);
    set({ content });
    requestAnimationFrame(() => {
      el.focus();
      const start = a + (linePrefix ? insert.length - selected.length : before.length);
      el.setSelectionRange(start, start + selected.length);
    });
  };

  const tools = [
    { icon: Heading2, label: 'Heading', run: () => format('## ', '', 'Heading', true) },
    { icon: Bold, label: 'Bold', run: () => format('**', '**', 'bold text') },
    { icon: Italic, label: 'Italic', run: () => format('*', '*', 'italic text') },
    { icon: Link2, label: 'Link', run: () => format('[', '](https://)', 'link text') },
    { icon: List, label: 'Bullet list', run: () => format('- ', '', 'List item', true) },
    { icon: Quote, label: 'Quote', run: () => format('> ', '', 'Quote', true) },
    { icon: Code, label: 'Code', run: () => format('`', '`', 'code') },
    { icon: Sigma, label: 'Math', run: () => format('$', '$', 'E = mc^2') },
  ];

  return (
    <Shell wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="!font-sans text-2xl font-semibold text-[var(--editorial-ink)]">Write</h1>
        <button
          onClick={signOut}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--editorial-muted)] hover:text-[var(--editorial-ink)]"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      {!github && (
        <p className="mt-4 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-700">
          GITHUB_TOKEN is not set on the server, so posts can&apos;t be saved yet.
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* Post list */}
        <aside>
          <button
            onClick={newPost}
            className="mb-4 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[var(--editorial-border)] px-3 py-2 text-sm font-medium text-[var(--editorial-ink)] hover:border-[var(--editorial-ink)]"
          >
            <Plus className="h-4 w-4" /> New post
          </button>
          <p className="mb-2 text-[13px] font-medium text-[var(--editorial-muted)]">Your posts</p>
          {posts === null ? (
            <Loader2 className="h-4 w-4 animate-spin text-[var(--editorial-muted)]" />
          ) : listError ? (
            <p className="text-sm text-red-600">{listError}</p>
          ) : posts.length === 0 ? (
            <p className="text-sm text-[var(--editorial-muted)]">No posts yet.</p>
          ) : (
            <ul className="space-y-1">
              {posts.map((p) => (
                <li key={p.slug}>
                  <button
                    onClick={() => openPost(p.slug)}
                    className={`w-full rounded-md px-2.5 py-2 text-left transition-colors hover:bg-[var(--editorial-chip)] ${
                      doc.sha && doc.slug === p.slug ? 'bg-[var(--editorial-chip)]' : ''
                    }`}
                  >
                    <span className="line-clamp-2 text-sm leading-5 text-[var(--editorial-ink)]">{p.title}</span>
                    <span className="mt-0.5 block text-xs text-[var(--editorial-muted)]">
                      {p.date}
                      {p.draft && <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-700">Draft</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* Editor */}
        <section className="min-w-0">
          {busy === 'load' ? (
            <Loader2 className="h-5 w-5 animate-spin text-[var(--editorial-muted)]" />
          ) : (
            <>
              <input
                value={doc.title}
                onChange={(e) => set({ title: e.target.value })}
                maxLength={LIMITS.title}
                placeholder="Post title"
                aria-label="Title"
                className="w-full border-0 bg-transparent px-0 text-3xl font-semibold text-[var(--editorial-ink)] placeholder:text-[var(--editorial-soft)] focus:outline-none"
              />
              <p className="mt-1 text-[13px] text-[var(--editorial-muted)]">
                shahanahmed.com/blog/<span className="text-[var(--editorial-ink)]">{publishSlug}</span>
                {isExisting && !doc.draft && <span className="ml-1">(fixed once published)</span>}
                {!titleSlug && doc.draft && (
                  <span className="ml-1">(add an English word to the title for a readable address)</span>
                )}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_170px]">
                <input
                  value={doc.tags}
                  onChange={(e) => set({ tags: e.target.value })}
                  placeholder="Tags, separated by commas"
                  aria-label="Tags"
                  className={field}
                />
                <input
                  type="date"
                  value={doc.date}
                  onChange={(e) => set({ date: e.target.value })}
                  aria-label="Publish date"
                  className={field}
                />
              </div>
              <textarea
                value={doc.excerpt}
                onChange={(e) => set({ excerpt: e.target.value })}
                maxLength={LIMITS.excerpt}
                rows={2}
                placeholder="One- or two-sentence summary (shown on Google and link previews)"
                aria-label="Summary"
                className={`${field} mt-3 resize-none`}
              />

              {/* Toolbar + view switch */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--editorial-border)] pb-2">
                <div className="flex flex-wrap gap-0.5">
                  {tools.map(({ icon: Icon, label, run }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={run}
                      title={label}
                      aria-label={label}
                      className="rounded p-1.5 text-[var(--editorial-muted)] hover:bg-[var(--editorial-chip)] hover:text-[var(--editorial-ink)]"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
                <div className="flex rounded-md bg-[var(--editorial-chip)] p-0.5 text-sm lg:hidden">
                  {(['write', 'preview'] as const).map((v) => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      className={`inline-flex items-center gap-1 rounded px-3 py-1 capitalize ${
                        view === v ? 'bg-[var(--editorial-bg)] text-[var(--editorial-ink)] shadow-sm' : 'text-[var(--editorial-muted)]'
                      }`}
                    >
                      {v === 'write' ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 grid gap-5 lg:grid-cols-2">
                <textarea
                  ref={textRef}
                  value={doc.content}
                  onChange={(e) => set({ content: e.target.value })}
                  placeholder={'Write in Markdown…\n\n## A heading\nSome **bold** text, a [link](https://example.com), and math like $E = mc^2$.'}
                  aria-label="Post body (Markdown)"
                  spellCheck
                  className={`${field} min-h-[60vh] resize-y font-mono text-[14px] leading-6 ${view === 'preview' ? 'hidden lg:block' : ''}`}
                />
                <div
                  className={`min-h-[60vh] overflow-auto rounded-md border border-[var(--editorial-border)] bg-[#f7f4ed] px-6 py-4 ${
                    view === 'write' ? 'hidden lg:block' : ''
                  }`}
                  aria-label="Preview"
                >
                  {doc.content.trim() ? (
                    <BlogMarkdown content={doc.content} />
                  ) : (
                    <p className="pt-2 text-sm text-[#7c7163]">The preview appears here as you type.</p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => save(true)}
                  disabled={!!busy || !github}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--editorial-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--editorial-bg)] hover:opacity-85 disabled:opacity-50"
                >
                  {busy === 'publish' && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isExisting && !doc.draft ? 'Update post' : 'Publish'}
                </button>
                <button
                  onClick={() => save(false)}
                  disabled={!!busy || !github}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--editorial-border)] px-5 py-2.5 text-sm font-medium text-[var(--editorial-ink)] hover:border-[var(--editorial-ink)] disabled:opacity-50"
                >
                  {busy === 'draft' && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isExisting && !doc.draft ? 'Unpublish (move to drafts)' : 'Save draft'}
                </button>
                <span className="text-[13px] text-[var(--editorial-muted)]">
                  {words} words · {Math.max(1, Math.round(words / 200))} min read
                  {busy === 'auto'
                    ? ' · Saving draft…'
                    : autoError
                      ? ` · Auto-save failed: ${autoError}`
                      : dirty
                        ? doc.draft
                          ? ' · Auto-saves when you pause'
                          : ' · Unsaved changes (click Update post)'
                        : doc.sha
                          ? doc.draft
                            ? autoSavedAt
                              ? ` · Draft saved automatically at ${autoSavedAt}`
                              : ' · Saved as draft'
                            : ' · Published'
                          : ''}
                </span>
              </div>

              {notice && (
                <p
                  role="status"
                  className={`mt-4 rounded-md px-3 py-2 text-sm ${
                    notice.kind === 'ok' ? 'bg-green-500/10 text-green-700' : 'bg-red-500/10 text-red-600'
                  }`}
                >
                  {notice.text}{' '}
                  {notice.link && (
                    <Link href={notice.link} target="_blank" className="underline underline-offset-2">
                      View post →
                    </Link>
                  )}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </Shell>
  );
}
