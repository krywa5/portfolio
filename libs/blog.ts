import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type BlogLocale = "pl" | "en";

export type BlogHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type BlogPostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  featured: boolean;
  readingTimeMinutes: number;
  locale: BlogLocale;
  isFallbackLocale: boolean;
};

export type BlogPost = BlogPostMeta & {
  content: string;
  headings: BlogHeading[];
};

type RawFrontmatter = {
  title?: string;
  description?: string;
  date?: string;
  tags?: string[];
  featured?: boolean;
  draft?: boolean;
};

const CONTENT_ROOT = path.join(process.cwd(), "content", "blog");
const VALID_EXTENSIONS = new Set([".md", ".mdx"]);

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function estimateReadingTime(content: string): number {
  const words = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\-[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function extractHeadings(content: string): BlogHeading[] {
  const headings: BlogHeading[] = [];
  const lines = content.split(/\r?\n/);
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (match) {
      const level = match[1].length as 2 | 3;
      const text = match[2].replace(/`/g, "").trim();
      headings.push({
        id: slugifyHeading(text),
        text,
        level,
      });
    }
  }

  return headings;
}

function readPostsInLocale(locale: BlogLocale): BlogPost[] {
  const dir = path.join(CONTENT_ROOT, locale);
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const posts: BlogPost[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!VALID_EXTENSIONS.has(ext)) continue;

    const slug = path.basename(entry.name, ext);
    const fullPath = path.join(dir, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const fm = data as RawFrontmatter;

    if (fm.draft) continue;
    if (!fm.title || !fm.description || !fm.date) continue;

    posts.push({
      slug,
      title: String(fm.title),
      description: String(fm.description),
      date: String(fm.date),
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      featured: Boolean(fm.featured),
      readingTimeMinutes: estimateReadingTime(content),
      locale,
      isFallbackLocale: false,
      content,
      headings: extractHeadings(content),
    });
  }

  return posts;
}

/**
 * Returns all published posts for the requested locale, falling back to the
 * secondary locale for slugs that exist only in one language.
 */
export function getAllPosts(locale: BlogLocale): BlogPostMeta[] {
  const fallbackLocale: BlogLocale = locale === "pl" ? "en" : "pl";
  const primaryPosts = readPostsInLocale(locale);
  const secondaryPosts = readPostsInLocale(fallbackLocale);

  const bySlug = new Map<string, BlogPostMeta>();

  for (const post of primaryPosts) {
    const { content: _c, headings: _h, ...meta } = post;
    void _c;
    void _h;
    bySlug.set(post.slug, meta);
  }

  for (const post of secondaryPosts) {
    if (bySlug.has(post.slug)) continue;
    const { content: _c, headings: _h, ...meta } = post;
    void _c;
    void _h;
    bySlug.set(post.slug, { ...meta, isFallbackLocale: true });
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getPostBySlug(
  locale: BlogLocale,
  slug: string
): BlogPost | null {
  const fallbackLocale: BlogLocale = locale === "pl" ? "en" : "pl";
  const primary = readPostsInLocale(locale).find((p) => p.slug === slug);
  if (primary) return primary;

  const secondary = readPostsInLocale(fallbackLocale).find(
    (p) => p.slug === slug
  );
  if (secondary) {
    return { ...secondary, isFallbackLocale: true };
  }

  return null;
}

export function getAllPostSlugs(): { locale: BlogLocale; slug: string }[] {
  const locales: BlogLocale[] = ["pl", "en"];
  const params: { locale: BlogLocale; slug: string }[] = [];

  for (const locale of locales) {
    for (const post of getAllPosts(locale)) {
      params.push({ locale, slug: post.slug });
    }
  }

  return params;
}
