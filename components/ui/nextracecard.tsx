"use client";

import type { F1Race, RaceSession } from "@/lib/f1";

import * as flags from "country-flag-icons/react/3x2";
import Image from "next/image";
import { useState } from "react";

import RaceWeekend, { RaceSchedule } from "./raceweekend";

import { getCircuitImage } from "@/lib/circuitImages";
import { countryCode } from "@/lib/countries";

interface NextRaceCardProps {
  race: F1Race;
  /** Every session of the weekend, in order. */
  sessions: RaceSession[];
}

/**
 * The hero is one block that the circuit photo fills, so opening the schedule
 * appends a panel underneath instead of stretching the picture and moving the
 * circuit around inside it.
 */
export default function NextRaceCard({ race, sessions }: NextRaceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { Circuit } = race;
  const code = countryCode(Circuit.Location.country);
  const Flag = code ? flags[code as keyof typeof flags] : undefined;

  return (
    <div className="overflow-hidden rounded-2xl bg-neutral-900 text-white">
      <div className="relative isolate flex min-h-[16rem] flex-col justify-between gap-8 p-6 sm:min-h-[18rem] sm:p-8">
        <Image
          fill
          priority
          alt={`${Circuit.circuitName}`}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 1000px"
          src={getCircuitImage(Circuit.circuitId)}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" />
        {/* The circuit photos are busy, so the timer gets its own scrim. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            Next race · Round {race.round}
          </p>
          <h2 className="mt-2 text-3xl font-black leading-none sm:text-4xl">
            {race.raceName}
          </h2>
          <div className="mt-3 flex items-center gap-2 text-sm text-white/80">
            {Flag && (
              <Flag
                className="h-4 w-6 shrink-0 rounded-sm ring-1 ring-white/25"
                title={Circuit.Location.country}
              />
            )}
            <span>{Circuit.Location.country}</span>
            <span className="text-white/40">·</span>
            <span className="truncate">{Circuit.circuitName}</span>
          </div>
        </div>
        <div className="relative">
          <RaceWeekend
            expanded={expanded}
            sessions={sessions}
            onToggle={() => setExpanded((open) => !open)}
          />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/15">
          <RaceSchedule sessions={sessions} />
        </div>
      )}
    </div>
  );
}
