import type { Metadata } from "next";

import NewsArticleCard, {
  type NewsCardVariant,
} from "@/components/ui/newsarticle";
import { getLatestNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "News",
};

/**
 * A fixed mosaic rather than a random one: two lead stories and ten square
 * tiles. On four columns that fills four full rows, and the tallest and widest
 * cards stay close to square because the row height matches a column's width.
 */
const mosaic: Array<{ variant: NewsCardVariant; className: string }> = [
  { variant: "feature", className: "row-span-2 sm:col-span-2" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "feature", className: "row-span-2 sm:col-span-2" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
  { variant: "tile", className: "" },
];

export default async function NewsPage() {
  const articles = await getLatestNews(mosaic.length);

  return (
    <>
      <h1 className="m-8 mb-0 font-bold text-4xl">News</h1>
      <p className="mx-8 mb-8 mt-2 text-muted-foreground">
        The latest Formula 1 stories from Autosport and Motorsport.com
      </p>
      <div className="mx-8 mb-12">
        {articles.length === 0 ? (
          <div className="rounded-2xl border p-8 text-muted-foreground">
            The news feed is not available right now. Please try again later.
          </div>
        ) : (
          <div className="grid auto-rows-[15rem] grid-flow-row-dense gap-5 sm:grid-cols-2 lg:auto-rows-[16.5rem] lg:grid-cols-4 lg:gap-6">
            {articles.map((article, index) => {
              const slot = mosaic[index % mosaic.length];

              return (
                <NewsArticleCard
                  key={article.url}
                  article={article}
                  className={slot.className}
                  variant={slot.variant}
                />
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
