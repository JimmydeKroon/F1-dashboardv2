/**
 * NewsAPI (newsapi.org) headlines for the news columns. The key lives in
 * .env.local and is only read here, on the server, so it never reaches the
 * browser: the free plan does not allow browser requests anyway.
 */
const NEWS_API = "https://newsapi.org/v2/everything";

/** The two outlets the feed follows. */
const DOMAINS = "autosport.com,motorsport.com";
const QUERY = '"Formula 1" OR "Formula One" OR "F1 racing"';

/** The free plan allows 100 requests a day, so the feed is cached for half an hour. */
const REVALIDATE_SECONDS = 1800;

export interface NewsArticle {
  title: string;
  description: string | null;
  url: string;
  image: string | null;
  source: string;
  publishedAt: string;
}

interface RawArticle {
  source?: { name?: string | null } | null;
  title?: string | null;
  description?: string | null;
  url?: string | null;
  urlToImage?: string | null;
  publishedAt?: string | null;
}

interface NewsApiResponse {
  status: string;
  message?: string;
  articles?: RawArticle[];
}

function toArticle(raw: RawArticle): NewsArticle | null {
  // Deleted articles come back as "[Removed]" stubs without a working link.
  if (!raw.title || !raw.url || raw.title === "[Removed]") {
    return null;
  }

  return {
    title: raw.title,
    description:
      raw.description && raw.description !== "[Removed]"
        ? raw.description
        : null,
    url: raw.url,
    image: raw.urlToImage ?? null,
    source: raw.source?.name ?? "News",
    publishedAt: raw.publishedAt ?? new Date().toISOString(),
  };
}

/**
 * The most recent F1 articles, newest first. A missing key or a failed request
 * returns an empty list so the pages that host the news still render.
 */
export async function getLatestNews(pageSize = 3): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    console.warn("NEWS_API_KEY is not set, skipping the news feed");

    return [];
  }

  const params = new URLSearchParams({
    q: QUERY,
    domains: DOMAINS,
    language: "en",
    sortBy: "publishedAt",
    // A couple of extras cover the duplicates that are dropped below.
    pageSize: String(pageSize + 3),
    apiKey,
  });

  try {
    const response = await fetch(`${NEWS_API}?${params.toString()}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });

    // The URL carries the key, so only the status is ever logged.
    if (!response.ok) {
      console.error(`NewsAPI request failed (${response.status})`);

      return [];
    }

    const data = (await response.json()) as NewsApiResponse;

    if (data.status !== "ok") {
      console.error(
        `NewsAPI returned status ${data.status}: ${data.message ?? "unknown error"}`,
      );

      return [];
    }

    // The same story is sometimes syndicated twice into one page of results.
    const seen = new Set<string>();

    return (data.articles ?? [])
      .map(toArticle)
      .filter((article): article is NewsArticle => article !== null)
      .filter((article) => {
        if (seen.has(article.url)) {
          return false;
        }

        seen.add(article.url);

        return true;
      })
      .slice(0, pageSize);
  } catch (error) {
    console.error("NewsAPI request failed", error);

    return [];
  }
}
