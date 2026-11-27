import type { NewsArticle } from "@/lib/news";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";

/** A fixed locale keeps the server and the browser rendering the same date. */
const publishedDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

/**
 * Only two shapes are used on the news page: a lead card spanning two rows and
 * two columns, and square tiles. That keeps every card close to square, which
 * reads better under a headline than a wide, thin strip.
 */
export type NewsCardVariant = "sidebar" | "feature" | "tile";

const surfaces: Record<NewsCardVariant, string> = {
  // The home column is narrow just above lg, so the cards shrink to stay square.
  sidebar: "min-h-[16rem] p-5 lg:min-h-[14rem] xl:min-h-[16rem]",
  feature: "h-full p-6 sm:p-8",
  tile: "p-5",
};

const titles: Record<NewsCardVariant, string> = {
  sidebar: "text-base",
  feature: "text-2xl sm:text-3xl",
  tile: "text-base",
};

const titleClamp: Record<NewsCardVariant, string> = {
  sidebar: "line-clamp-3",
  feature: "line-clamp-2 sm:line-clamp-3",
  tile: "line-clamp-3",
};

const withDescription: NewsCardVariant[] = ["sidebar", "feature"];

interface NewsArticleCardProps {
  article: NewsArticle;
  variant?: NewsCardVariant;
  /** Grid placement, when the card sits in the news page mosaic. */
  className?: string;
}

/**
 * A headline over its own photograph. The whole card links out to the article,
 * so the "Read article" pill is styled rather than wrapped in a second anchor.
 */
export default function NewsArticleCard({
  article,
  variant = "sidebar",
  className,
}: NewsArticleCardProps) {
  return (
    <a
      className={cn(
        "group relative isolate flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-neutral-900 text-white outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand-main focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        surfaces[variant],
        className,
      )}
      href={article.url}
      rel="noopener noreferrer"
      target="_blank"
    >
      {article.image && (
        <Image
          fill
          alt=""
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          priority={variant === "feature"}
          sizes="(max-width: 640px) 100vw, 480px"
          src={article.image}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-black/25" />

      <p className="relative flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">
        <span className="truncate">{article.source}</span>
        <span className="text-white/30">·</span>
        <time className="shrink-0" dateTime={article.publishedAt}>
          {publishedDate.format(new Date(article.publishedAt))}
        </time>
      </p>

      <div className="relative">
        <h3
          className={cn(
            "font-bold leading-tight [text-wrap:balance]",
            titles[variant],
            titleClamp[variant],
          )}
        >
          {article.title}
        </h3>
        {article.description && withDescription.includes(variant) && (
          <p
            className={cn(
              "mt-2 text-white/75",
              variant === "feature"
                ? "line-clamp-2 text-sm sm:line-clamp-3"
                : "line-clamp-2 text-xs",
            )}
          >
            {article.description}
          </p>
        )}
        {variant !== "tile" && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur transition-colors group-hover:bg-white/20">
            Read article
            <ArrowUpRight aria-hidden className="h-3 w-3" />
          </span>
        )}
      </div>
    </a>
  );
}
