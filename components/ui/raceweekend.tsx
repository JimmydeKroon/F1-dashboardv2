"use client";

import type { RaceSession } from "@/lib/f1";

import { useEffect, useMemo, useState } from "react";

import { formatRaceDayTime, formatSessionDayTime } from "@/lib/datetime";

const pad = (value: number) => String(value).padStart(2, "0");

function TimeUnit({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-10 flex-col items-center">
      <span className="text-2xl font-black tabular-nums leading-none sm:text-3xl">
        {value}
      </span>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-white/60">
        {label}
      </span>
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden
      className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
    >
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface RaceWeekendProps {
  sessions: RaceSession[];
  expanded: boolean;
  onToggle: () => void;
}

/**
 * The weekend clock: counts down to the next session that has not started yet.
 * The clock only runs in the browser, so the server renders placeholders to
 * keep the markup identical during hydration.
 */
export default function RaceWeekend({
  sessions,
  expanded,
  onToggle,
}: RaceWeekendProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  const upcoming = useMemo(
    () =>
      now === null
        ? undefined
        : sessions.find((session) => Date.parse(session.start) > now),
    [now, sessions],
  );

  const race = sessions.find((session) => session.name === "Race");

  // While the countdown already points at the grand prix, repeating its start
  // underneath would just say the same thing twice.
  const showRaceStart =
    now !== null && race !== undefined && upcoming?.name !== "Race";

  const remaining =
    now !== null && upcoming
      ? Math.max(0, Date.parse(upcoming.start) - now)
      : null;

  const days = remaining === null ? null : Math.floor(remaining / 86_400_000);
  const hours =
    remaining === null ? null : Math.floor(remaining / 3_600_000) % 24;
  const minutes =
    remaining === null ? null : Math.floor(remaining / 60_000) % 60;
  const seconds = remaining === null ? null : Math.floor(remaining / 1000) % 60;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Next session
          </p>
          <p className="mt-1 text-lg font-bold leading-tight">
            {upcoming?.name ??
              (now === null ? "\u00A0" : "This weekend is done")}
          </p>
        </div>
        {upcoming && (
          <div className="flex items-end gap-3 sm:gap-4">
            <TimeUnit label="Days" value={days === null ? "--" : pad(days)} />
            <span className="pb-4 text-2xl font-light text-white/30">:</span>
            <TimeUnit label="Hrs" value={hours === null ? "--" : pad(hours)} />
            <span className="pb-4 text-2xl font-light text-white/30">:</span>
            <TimeUnit
              label="Min"
              value={minutes === null ? "--" : pad(minutes)}
            />
            <span className="pb-4 text-2xl font-light text-white/30">:</span>
            <TimeUnit
              label="Sec"
              value={seconds === null ? "--" : pad(seconds)}
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
        <p className="text-xs font-medium text-white/70">
          {showRaceStart && race ? (
            <>Race · {formatRaceDayTime(race.start)}</>
          ) : null}
        </p>
        <button
          aria-controls="race-weekend-schedule"
          aria-expanded={expanded}
          className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-white/20"
          type="button"
          onClick={onToggle}
        >
          {expanded ? "Hide sessions" : "All session times"}
          <Chevron open={expanded} />
        </button>
      </div>
    </div>
  );
}

/** The whole weekend in the visitor's time zone, below the card's photo. */
export function RaceSchedule({ sessions }: { sessions: RaceSession[] }) {
  return (
    <div className="px-6 py-5 sm:px-8" id="race-weekend-schedule">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
        Weekend schedule · your local time
      </p>
      <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {sessions.map((session) => (
          <li
            key={session.name}
            className="flex items-baseline justify-between gap-4 text-sm"
          >
            <span className="min-w-0 truncate text-white/70">
              {session.name}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {formatSessionDayTime(session.start)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
