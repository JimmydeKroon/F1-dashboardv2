/**
 * Session times arrive from the API in UTC, but a race weekend only makes sense
 * in the visitor's own clock, so these helpers format with the browser's locale
 * and time zone. Call them from the client after mount: the server has no idea
 * which time zone the visitor is in.
 */
const raceDay = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortDay = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const clock = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
});

function toDate(iso: string): Date | null {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Sunday 25 October · 20:00" */
export function formatRaceDayTime(iso: string): string {
  const date = toDate(iso);

  return date ? `${raceDay.format(date)} · ${clock.format(date)}` : "—";
}

/** "Fri 23 Oct · 18:30" */
export function formatSessionDayTime(iso: string): string {
  const date = toDate(iso);

  return date ? `${shortDay.format(date)} · ${clock.format(date)}` : "—";
}
