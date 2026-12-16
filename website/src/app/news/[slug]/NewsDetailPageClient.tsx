"use client";

import Link from "next/link";
import Image from "next/image";
import { Calendar, User, ArrowLeft } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import { NewsArticle } from "@/data/news";
import { useLanguage } from "@/context/LanguageContext";

interface NewsDetailPageClientProps {
  article: NewsArticle;
}

export default function NewsDetailPageClient({ article }: NewsDetailPageClientProps) {
  const { language, t } = useLanguage();

  const title =
    language === "gu" && article.titleGu
      ? article.titleGu
      : language === "hi" && article.titleHi
      ? article.titleHi
      : article.title;

  const excerpt =
    language === "gu" && article.excerptGu
      ? article.excerptGu
      : language === "hi" && article.excerptHi
      ? article.excerptHi
      : article.excerpt;

  const content =
    language === "gu" && article.contentGu
      ? article.contentGu
      : language === "hi" && article.contentHi
      ? article.contentHi
      : article.content;

  const locale = language === "gu" ? "gu-IN" : language === "hi" ? "hi-IN" : "en-IN";
  const dateObj = new Date(article.date);
  const formattedDate = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : article.date;

  return (
    <>
      <PageHero
        title={title}
        titleHi={language === "en" ? article.titleHi || "" : ""}
        subtitle={t("brandTitle")}
        breadcrumbs={[
          { label: t("navNews"), href: "/news" },
          { label: title, href: `/news/${article.slug}` },
        ]}
      />

      <article className="py-16 md:py-24 bg-background">
        <div className="max-w-4xl mx-auto px-6">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-saffron hover:text-maroon transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>{t("newsDetailBack")}</span>
          </Link>

          {/* Article Header Meta */}
          <div className="border-b border-border pb-6 mb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar size={14} className="text-saffron" />
                {formattedDate}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5 font-medium">
                <User size={14} className="text-saffron" />
                {article.author}
              </span>
              <span>•</span>
              <span className="px-2.5 py-0.5 rounded-full bg-saffron/10 text-saffron font-bold text-xs capitalize">
                {article.category}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground font-devanagari leading-snug mb-3">
              {title}
            </h1>
            {title !== article.title && (
              <p className="text-base md:text-lg text-muted-foreground font-medium">
                {article.title}
              </p>
            )}
          </div>

          {/* Main Visual */}
          {article.image && (
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-border mb-8 shadow-sm">
              <Image
                src={article.image}
                alt={title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 896px"
              />
            </div>
          )}

          {/* Excerpt / Lead */}
          {excerpt && (
            <div className="p-6 rounded-2xl bg-[#FAF2E0]/70 border border-[#D9A52B]/40 mb-8 space-y-2">
              <p className="text-base md:text-lg font-semibold text-foreground font-devanagari leading-relaxed">
                {excerpt}
              </p>
            </div>
          )}

          {/* Full Body Content */}
          <div className="space-y-6 text-foreground leading-relaxed">
            <div className="space-y-4 font-devanagari text-base md:text-lg border-b border-border/60 pb-6">
              <h3 className="text-xl font-bold text-saffron">{t("articleContentHeading")}</h3>
              <p className="whitespace-pre-line leading-relaxed">
                {content}
              </p>
            </div>
          </div>

          {/* Official Notice Attribution */}
          <div className="mt-12 p-5 rounded-xl bg-card border border-border text-xs text-muted-foreground flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span>
              {t("newsAuthor")}: {article.author} · {t("brandTitle")}
            </span>
            <Link
              href="/news"
              className="text-[#B52A12] font-bold hover:underline cursor-pointer"
            >
              {t("newsDetailBack")}
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
