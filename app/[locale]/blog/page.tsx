import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import BlogListClient from "@/components/blog/BlogListClient";
import { BlogLocale, getAllPosts } from "@/libs/blog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });

  return {
    title: `${t("title")} — Krystian Wasilewski`,
    description: t("subtitle"),
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: BlogLocale = locale === "pl" ? "pl" : "en";
  const t = await getTranslations({ locale: safeLocale, namespace: "Blog" });
  const posts = getAllPosts(safeLocale);

  return (
    <section className="py-10 xl:py-14">
      <div className="container mx-auto flex flex-col gap-10">
        <div className="max-w-3xl flex flex-col gap-3">
          <span className="text-sm uppercase tracking-[3px] text-accent font-medium">
            {t("eyebrow")}
          </span>
          <h1 className="h2">{t("title")}</h1>
          <p className="text-white/75 text-sm sm:text-base leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        <BlogListClient posts={posts} />
      </div>
    </section>
  );
}
