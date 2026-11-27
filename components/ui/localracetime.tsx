"use client";

import { useEffect, useState } from "react";

import { formatRaceDayTime } from "@/lib/datetime";

/**
 * The race start in the visitor's local time. The server renders the dash
 * because only the browser knows the time zone; the real time follows on mount.
 */
export default function LocalRaceTime({ start }: { start: string }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    setLabel(formatRaceDayTime(start));
  }, [start]);

  return <span suppressHydrationWarning>{label ?? "—"}</span>;
}
