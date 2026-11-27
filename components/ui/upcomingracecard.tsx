import type { F1Race } from "@/lib/f1";

import Image from "next/image";
import * as flags from "country-flag-icons/react/3x2";

import LocalRaceTime from "./localracetime";

import { getCircuitImage } from "@/lib/circuitImages";
import { countryCode } from "@/lib/countries";
import { getRaceStart } from "@/lib/f1";

interface UpcomingRaceCardProps {
  race: F1Race;
}

/** A compact preview of a race after the next one, without the weekend clock. */
export default function UpcomingRaceCard({ race }: UpcomingRaceCardProps) {
  const { Circuit } = race;
  const code = countryCode(Circuit.Location.country);
  const Flag = code ? flags[code as keyof typeof flags] : undefined;
  const start = getRaceStart(race);

  return (
    <div className="relative isolate flex min-h-[10rem] flex-col justify-between overflow-hidden rounded-2xl bg-neutral-900 p-5 text-white">
      <Image
        fill
        alt={Circuit.circuitName}
        className="object-cover"
        sizes="(max-width: 640px) 100vw, 320px"
        src={getCircuitImage(Circuit.circuitId)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30" />
      <p className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
        Round {race.round}
      </p>
      <div className="relative mt-6">
        <h3 className="text-lg font-black leading-none">{race.raceName}</h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-white/75">
          {Flag && (
            <Flag
              className="h-3 w-5 shrink-0 rounded-sm ring-1 ring-white/25"
              title={Circuit.Location.country}
            />
          )}
          <span className="truncate">{Circuit.Location.country}</span>
        </div>
        <p className="mt-2 text-xs font-semibold tabular-nums text-white">
          {start ? <LocalRaceTime start={start} /> : "Time to be confirmed"}
        </p>
      </div>
    </div>
  );
}
