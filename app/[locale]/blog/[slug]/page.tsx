import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  BlogLocale,
  getAllPostSlugs,
  getPostBySlug,
  slugifyHeading,
} from "@/libs/blog";
import ReadingProgressBar from "@/components/blog/ReadingProgressBar";
import CodeBlock from "@/components/blog/CodeBlock";
import TableOfContents from "@/components/blog/TableOfContents";
import { ReactNode } from "react";

function extractText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(extractText).join("");
  }
  if (
    children &&
    typeof children === "object" &&
    "props" in children &&
    (children as { props?: { children?: ReactNode } }).props?.children
  ) {
    return extractText(
      (children as { props: { children: ReactNode } }).props.children
    );
  }
  return "";
}

function formatDate(dateStr: string, locale: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export async function generateStaticParams() {
  return getAllPostSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: BlogLocale = locale === "pl" ? "pl" : "en";
  const post = getPostBySlug(safeLocale, slug);

  if (!post) {
    return { title: "Not found — Krystian Wasilewski" };
  }

  return {
    title: `${post.title} — Krystian Wasilewski`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale: BlogLocale = locale === "pl" ? "pl" : "en";
  const post = getPostBySlug(safeLocale, slug);

  if (!post) {
    notFound();
  }

  const t = await getTranslations({ locale: safeLocale, namespace: "Blog" });

  return (
    <>
      <ReadingProgressBar />

      <article className="py-10 xl:py-14">
        <div className="container mx-auto flex flex-col gap-10">
          {/* Back link */}
          <div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs sm:text-sm text-white/65 hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t("back-to-blog")}</span>
            </Link>
          </div>

          {/* Article Header */}
          <header className="max-w-3xl flex flex-col gap-5 border-b border-white/10 pb-8">
            <div className="flex flex-wrap items-center gap-4 text-xs text-white/55 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {formatDate(post.date, safeLocale)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {t("reading-time", { minutes: post.readingTimeMinutes })}
              </span>
              {post.isFallbackLocale && (
                <span className="px-2 py-0.5 rounded bg-[#232329] border border-white/15 uppercase text-[10px] text-white/75">
                  {t("fallback-locale-badge", {
                    lang: post.locale.toUpperCase(),
                  })}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-bold leading-tight text-white">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-white/75 leading-relaxed">
              {post.description}
            </p>

            {post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-[#232329] border border-white/10 text-accent"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </header>

          {/* Content + Sticky ToC */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_260px] gap-12">
            <div className="max-w-3xl text-white/85 text-sm sm:text-base leading-relaxed">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h2: ({ children }) => {
                    const id = slugifyHeading(extractText(children));
                    return (
                      <h2
                        id={id}
                        className="scroll-mt-28 text-2xl sm:text-3xl font-bold text-white mt-10 mb-4"
                      >
                        {children}
                      </h2>
                    );
                  },
                  h3: ({ children }) => {
                    const id = slugifyHeading(extractText(children));
                    return (
                      <h3
                        id={id}
                        className="scroll-mt-28 text-xl font-bold text-accent mt-8 mb-3"
                      >
                        {children}
                      </h3>
                    );
                  },
                  p: ({ children }) => (
                    <p className="my-4 leading-relaxed text-white/80">
                      {children}
                    </p>
                  ),
                  ul: ({ children }) => (
                    <ul className="my-4 pl-6 list-disc space-y-2 text-white/80 marker:text-accent">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="my-4 pl-6 list-decimal space-y-2 text-white/80 marker:text-accent">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="leading-relaxed">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-white">
                      {children}
                    </strong>
                  ),
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target={href?.startsWith("http") ? "_blank" : undefined}
                      rel={
                        href?.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="text-accent underline underline-offset-4 hover:text-accent-hover transition-colors"
                    >
                      {children}
                    </a>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="my-6 border-l-2 border-accent bg-[#232329]/80 rounded-r-xl px-5 py-3 text-white/85 italic">
                      {children}
                    </blockquote>
                  ),
                  pre: ({ children }) => <>{children}</>,
                  code: ({ className, children }) => {
                    const match = /language-(\w+)/.exec(className || "");
                    const text = String(children).replace(/\n$/, "");
                    const isBlock = Boolean(match) || text.includes("\n");

                    if (isBlock) {
                      return (
                        <CodeBlock
                          code={text}
                          language={match?.[1]}
                          copyLabel={t("copy-code")}
                          copiedLabel={t("copied-code")}
                        />
                      );
                    }

                    return (
                      <code className="px-1.5 py-0.5 rounded bg-[#232329] border border-white/10 text-accent text-[0.9em] font-mono">
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

            <TableOfContents headings={post.headings} title={t("toc-title")} />
          </div>
        </div>
      </article>
    </>
  );
}
