"use client";

import { FunctionComponent, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { BlogPostMeta } from "@/libs/blog";

interface BlogListClientProps {
  posts: BlogPostMeta[];
}

function formatDate(dateStr: string, locale: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

const BlogListClient: FunctionComponent<BlogListClientProps> = ({ posts }) => {
  const t = useTranslations("Blog");
  const locale = useLocale();

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) tagSet.add(tag);
    }
    return Array.from(tagSet);
  }, [posts]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesTag = !activeTag || post.tags.includes(activeTag);
      if (!matchesTag) return false;
      if (!normalizedQuery) return true;
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.description.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [posts, activeTag, normalizedQuery]);

  const isFiltering = Boolean(normalizedQuery || activeTag);

  const featuredPost = useMemo(() => {
    if (isFiltering || filteredPosts.length === 0) return null;
    return filteredPosts.find((p) => p.featured) ?? filteredPosts[0];
  }, [isFiltering, filteredPosts]);

  const gridPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.slug !== featuredPost.slug);
  }, [featuredPost, filteredPosts]);

  const clearFilters = () => {
    setQuery("");
    setActiveTag(null);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Search + Tags toolbar */}
      <div className="bg-[#232329] border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-white/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search-placeholder")}
              aria-label={t("search-placeholder")}
              className="w-full h-11 pl-11 pr-10 rounded-xl bg-primary border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/45 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("clear-search")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <span className="text-xs font-mono text-white/55 shrink-0 px-1">
            {t("results-count", {
              count: filteredPosts.length,
              total: posts.length,
            })}
          </span>
        </div>

        {/* Tag pills */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                activeTag === null
                  ? "bg-accent text-primary border-accent font-bold"
                  : "bg-primary text-white/75 border-white/10 hover:border-accent/50"
              }`}
            >
              {t("all-tags")}
            </button>
            {allTags.map((tag) => {
              const isSelected = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(isSelected ? null : tag)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    isSelected
                      ? "bg-accent text-primary border-accent font-bold"
                      : "bg-primary text-white/75 border-white/10 hover:border-accent/50"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty state */}
      {filteredPosts.length === 0 ? (
        <div className="bg-[#232329] border border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-4">
          <BookOpen className="w-8 h-8 text-accent/60" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-white">{t("empty-title")}</h2>
            <p className="text-sm text-white/60 max-w-md">{t("empty-desc")}</p>
          </div>
          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs px-4 py-2 rounded-full bg-accent text-primary font-semibold hover:bg-accent-hover transition-colors"
            >
              {t("reset-filters")}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Featured Hero Card */}
          {featuredPost && (
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group relative rounded-2xl border border-accent/30 bg-gradient-to-br from-[#232329] via-[#232329] to-[#1a2923] p-6 sm:p-8 xl:p-10 flex flex-col gap-5 hover:border-accent transition-all shadow-[0_0_32px_rgba(0,255,153,0.06)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-accent bg-accent/10 border border-accent/30 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {t("featured-badge")}
                </span>
                <div className="flex items-center gap-4 text-xs text-white/55 font-mono">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {formatDate(featuredPost.date, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {t("reading-time", {
                      minutes: featuredPost.readingTimeMinutes,
                    })}
                  </span>
                  {featuredPost.isFallbackLocale && (
                    <span className="px-2 py-0.5 rounded bg-primary border border-white/15 uppercase text-[10px] text-white/75">
                      {featuredPost.locale}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 max-w-3xl">
                <h2 className="text-2xl sm:text-3xl font-bold text-white group-hover:text-accent transition-colors leading-snug">
                  {featuredPost.title}
                </h2>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {featuredPost.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <ul className="flex flex-wrap gap-2">
                  {featuredPost.tags.map((tag) => (
                    <li
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-md bg-primary/90 border border-white/10 text-accent/90"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:translate-x-1 transition-transform">
                  {t("read-article")}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          )}

          {/* Articles Grid */}
          {gridPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {gridPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group block h-full"
                >
                  <div className="h-full bg-[#232329] border border-white/10 group-hover:border-accent/50 rounded-2xl p-6 flex flex-col gap-4 transition-[transform,border-color] duration-200 ease-out will-change-transform transform-gpu [backface-visibility:hidden] group-hover:-translate-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-white/50 font-mono">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {formatDate(post.date, locale)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {t("reading-time", {
                            minutes: post.readingTimeMinutes,
                          })}
                        </span>
                        {post.isFallbackLocale && (
                          <span className="px-1.5 py-0.5 rounded bg-primary border border-white/15 uppercase text-[10px] text-white/75">
                            {post.locale}
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="text-xl font-bold text-white group-hover:text-accent transition-colors leading-snug">
                      {post.title}
                    </h2>

                    <p className="text-sm text-white/70 leading-relaxed line-clamp-3">
                      {post.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag) => (
                          <li
                            key={tag}
                            className="text-[11px] px-2.5 py-0.5 rounded-md bg-primary border border-white/10 text-white/75"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent group-hover:translate-x-1 transition-transform">
                        {t("read-more")}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BlogListClient;
