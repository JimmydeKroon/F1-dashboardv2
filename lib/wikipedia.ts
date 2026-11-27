/**
 * Driver and team biographies come from the same Wikipedia article the Ergast
 * API links to. The page is read through the MediaWiki parse API, which returns
 * the lead section as HTML: the infobox on the right holds the career numbers,
 * and the paragraphs underneath hold the summary text.
 *
 * A biography changes at most a few times a season, so responses are cached for
 * a day. Wikimedia asks every client to identify itself with a user agent.
 */
const WIKI_API = "https://en.wikipedia.org/w/api.php";
const REVALIDATE_SECONDS = 86400;
const USER_AGENT =
  "F1Dashboard/0.1 (Next.js formula 1 dashboard; local development)";

/** Long enough to introduce a person, short enough to read at a glance. */
const SUMMARY_LIMIT = 520;

export interface WikiFact {
  label: string;
  value: string;
}

export interface WikiProfile {
  /** The article title, which is not always the same as the URL slug. */
  title: string;
  summary: string | null;
  /** Career statistics from the infobox. */
  stats: WikiFact[];
  /** Infobox facts that describe the team rather than its record. */
  facts: WikiFact[];
  /** The article itself, for the "read more" link. */
  url: string;
}

/** The stat labels worth showing, in the order they should appear. */
const DRIVER_STATS = [
  "Championships",
  "Wins",
  "Podiums",
  "Pole positions",
  "Fastest laps",
  "Career points",
  "Entries",
  "First entry",
  "First win",
];

const TEAM_STATS = [
  "Constructors' Championships",
  "Drivers' Championships",
  "Race victories",
  "Podiums",
  "Pole positions",
  "Fastest laps",
  "Points",
  "Races entered",
];

const TEAM_FACTS = [
  "Base",
  "Team principal(s)",
  "Chassis",
  "Engine",
  "Founder(s)",
];

const ENTITIES: { [entity: string]: string } = {
  amp: "&",
  apos: "'",
  quot: '"',
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  middot: "·",
  times: "×",
  deg: "°",
  eacute: "é",
  egrave: "è",
  ouml: "ö",
  uuml: "ü",
  auml: "ä",
  ccedil: "ç",
  ntilde: "ñ",
  oslash: "ø",
  aacute: "á",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name] ?? match);
}

/**
 * Wikipedia opens a biography with a pronunciation such as
 * "(Dutch pronunciation: [ˈmɑks fɛrˈstɑpə(n)]; born 30 September 1997)". Those
 * brackets are noise on a dashboard, so any parenthetical block containing a
 * phonetic symbol or a slash is dropped; ordinary parentheses are kept.
 */
function stripPronunciations(text: string): string {
  let out = "";
  let index = 0;

  while (index < text.length) {
    const open = text.indexOf("(", index);

    if (open === -1) {
      return `${out}${text.slice(index)}`.trim();
    }

    let depth = 0;
    let end = -1;

    for (let cursor = open; cursor < text.length; cursor += 1) {
      if (text[cursor] === "(") {
        depth += 1;
      } else if (text[cursor] === ")") {
        depth -= 1;

        if (depth === 0) {
          end = cursor;
          break;
        }
      }
    }

    out += text.slice(index, open);

    if (end === -1) {
      return out.trim();
    }

    const inner = text.slice(open, end + 1);

    if (!/[/[]/.test(inner)) {
      out += inner;
    }

    index = end + 1;
  }

  return out.trim();
}

/** Turns a fragment of article HTML into the text a reader would see. */
function toText(html: string): string {
  return stripPronunciations(
    decodeEntities(
      html
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "")
        .replace(/<[^>]+>/g, " "),
    )
      .replace(/\s+/g, " ")
      .replace(/\s*\(\s*\)/g, "")
      .replace(/\s+([,.;:!?])/g, "$1"),
  )
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+([,.;:!?)])/g, "$1")
    .trim();
}

/**
 * The infobox is a plain table, so the label cells and the value cells beside
 * them are all that has to be read. Nested tables in the box are shallow enough
 * for a depth counter to find where the box ends.
 */
function infoboxHtml(html: string): string {
  const start = html.indexOf('<table class="infobox');

  if (start === -1) {
    return "";
  }

  let depth = 0;

  for (let index = start; index < html.length; index += 1) {
    if (html.startsWith("<table", index)) {
      depth += 1;
      index += 5;

      continue;
    }

    if (html.startsWith("</table>", index)) {
      depth -= 1;
      index += 7;

      if (depth === 0) {
        return html.slice(start, index);
      }
    }
  }

  return "";
}

/** Every match of a global regular expression, without relying on matchAll. */
function findAll(html: string, pattern: RegExp): RegExpExecArray[] {
  const found: RegExpExecArray[] = [];
  let match = pattern.exec(html);

  while (match !== null) {
    found.push(match);

    if (match.index === pattern.lastIndex) {
      pattern.lastIndex += 1;
    }

    match = pattern.exec(html);
  }

  return found;
}

function infoboxRows(box: string): WikiFact[] {
  const rows: WikiFact[] = [];
  const pattern =
    /class="infobox-label"[^>]*>([\s\S]*?)<\/th>\s*<td class="infobox-data[^"]*">([\s\S]*?)<\/td>/g;

  for (const match of findAll(box, pattern)) {
    const label = toText(match[1]);
    const value = toText(match[2]);

    if (label && value) {
      rows.push({ label, value });
    }
  }

  return rows;
}

function pick(rows: WikiFact[], labels: string[], limit: number): WikiFact[] {
  const picked: WikiFact[] = [];

  for (const wanted of labels) {
    const row = rows.find(
      (candidate) => candidate.label.toLowerCase() === wanted.toLowerCase(),
    );

    // Values that run long are usually a merged cell, not a single figure.
    if (row && row.value.length <= limit) {
      picked.push({ label: wanted, value: row.value });
    }
  }

  return picked;
}

/** The first paragraph or two of the article, ended on a sentence boundary. */
function leadParagraphs(html: string): string | null {
  const body = html.replace(/<table[\s\S]*?<\/table>/gi, " ");
  const paragraphs = findAll(body, /<p[^>]*>([\s\S]*?)<\/p>/gi)
    .map((match) => toText(match[1]))
    .filter((text) => text.length > 40);

  if (paragraphs.length === 0) {
    return null;
  }

  const text = paragraphs.join(" ");

  if (text.length <= SUMMARY_LIMIT) {
    return text;
  }

  // Keep whole sentences: cutting mid-clause reads worse than a shorter summary.
  let summary = "";

  for (const sentence of text.match(/[^.!?]+[.!?]+["')\]]?\s*/g) ?? []) {
    if (
      summary.length + sentence.length > SUMMARY_LIMIT &&
      summary.length > 0
    ) {
      break;
    }

    summary += sentence;
  }

  return summary.trim() || `${text.slice(0, SUMMARY_LIMIT).trim()}…`;
}

/** The article title from an API `url` field, e.g. Max_Verstappen. */
export function wikiTitleFromUrl(url: string | undefined): string | null {
  if (!url) {
    return null;
  }

  const match = url.match(/\/wiki\/([^?#]+)/);

  if (!match) {
    return null;
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function wikiPageUrl(title: string): string {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(
    title.replace(/ /g, "_"),
  ).replace(/%2F/g, "/")}`;
}

/**
 * The biography and career record of a driver or a team. A page that cannot be
 * read returns null rather than an empty profile, so the caller can leave the
 * Wikipedia sections out instead of rendering blank boxes.
 */
export async function getWikiProfile(
  url: string | undefined,
  kind: "driver" | "team",
): Promise<WikiProfile | null> {
  const title = wikiTitleFromUrl(url);

  if (!title) {
    return null;
  }

  const params = new URLSearchParams({
    action: "parse",
    page: title,
    prop: "text",
    section: "0",
    format: "json",
    formatversion: "2",
    redirects: "1",
  });

  try {
    const response = await fetch(`${WIKI_API}?${params.toString()}`, {
      headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      console.error(`Wikipedia request failed (${response.status})`);

      return null;
    }

    const data = (await response.json()) as {
      parse?: { title: string; text: string };
      error?: { info?: string };
    };

    if (!data.parse) {
      console.error(
        `Wikipedia could not parse ${title}: ${data.error?.info ?? "unknown error"}`,
      );

      return null;
    }

    const box = infoboxHtml(data.parse.text);
    const rows = box ? infoboxRows(box) : [];
    const label = kind === "driver" ? DRIVER_STATS : TEAM_STATS;

    return {
      title: data.parse.title,
      summary: leadParagraphs(data.parse.text),
      stats: pick(rows, label, 72),
      facts: kind === "team" ? pick(rows, TEAM_FACTS, 90) : [],
      url: wikiPageUrl(data.parse.title),
    };
  } catch (error) {
    console.error("Wikipedia request failed", error);

    return null;
  }
}
