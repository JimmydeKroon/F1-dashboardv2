import { ArrowRight } from "lucide-react";
import Link from "next/link";

import NewsArticleCard from "@/components/ui/newsarticle";
import NextRaceCard from "@/components/ui/nextracecard";
import UpcomingRaceCard from "@/components/ui/upcomingracecard";
import { SEASON, getUpcomingRaces } from "@/lib/f1";
import { getLatestNews } from "@/lib/news";

export default async function Home() {
  // The first weekend gets the full card; the next two only preview their race.
  const [weekends, news] = await Promise.all([
    getUpcomingRaces(3),
    getLatestNews(3),
  ]);
  const [next, ...following] = weekends;

  return (
    <>
      <h1 className="m-8 mb-14 font-bold text-4xl">Formula 1 {SEASON}</h1>
      <div className="mx-8 mb-12 grid items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {next ? (
            <NextRaceCard race={next.race} sessions={next.sessions} />
          ) : (
            <div className="rounded-2xl border p-8 text-muted-foreground">
              The {SEASON} season is over, there are no sessions left to run.
            </div>
          )}
          {following.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Upcoming races
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {following.map(({ race }) => (
                  <UpcomingRaceCard key={race.round} race={race} />
                ))}
              </div>
            </section>
          )}
        </div>

        {news.length > 0 && (
          /*
           * The label is taken out of the flow from lg up, so the first news
           * card starts level with the race card instead of a title height
           * below it; the heading sits in the gap above both.
           */
          <aside className="flex flex-col gap-5 lg:relative">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:absolute lg:-top-7 lg:left-0">
              Latest news
            </h2>
            {news.map((article) => (
              <NewsArticleCard key={article.url} article={article} />
            ))}
            <Link
              className="flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted"
              href="/news"
            >
              See more news
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </aside>
        )}
      </div>
    </>
  );
}
