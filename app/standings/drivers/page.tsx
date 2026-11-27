import type { Metadata } from "next";

import Image from "next/image";
import * as flags from "country-flag-icons/react/3x2";

import { SEASON, getCurrentLineup, getDriverStandings } from "@/lib/f1";
import { driverImages } from "@/lib/driverImages";
import { nationalityToCode } from "@/lib/nationalityMap";
import { teamAssets } from "@/lib/teamAssets";

export const metadata: Metadata = {
  title: "Drivers standings",
};

export default async function DriverStandingsPage() {
  const [standings, lineup] = await Promise.all([
    getDriverStandings(),
    getCurrentLineup(),
  ]);

  const teamByDriver = new Map(
    lineup.map((entry) => [entry.driver.driverId, entry.team]),
  );

  // Everyone in the championship keeps their points, including drivers that
  // have since left the grid; for those, fall back to their last team.
  const rows = standings.map((standing) => ({
    standing,
    team:
      teamByDriver.get(standing.Driver.driverId) ??
      standing.Constructors[standing.Constructors.length - 1],
  }));

  return (
    <>
      <h1 className="m-8 font-bold text-4xl">Drivers standings {SEASON}</h1>
      <p className="mx-8 mb-8 text-muted-foreground">
        The formula 1 drivers championship standings for the {SEASON} season
      </p>
      <div className="mx-8 mb-12 overflow-hidden rounded-xl border">
        <div className="hidden grid-cols-[3rem_minmax(0,1fr)_5rem_11rem_5rem] items-center gap-4 border-b bg-muted/50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
          <span>Pos</span>
          <span>Driver</span>
          <span>Nationality</span>
          <span>Team</span>
          <span className="text-right">Points</span>
        </div>
        <ul>
          {rows.map(({ standing, team }) => {
            const driver = standing.Driver;
            const headshot = driverImages[driver.driverId];
            const countryCode = nationalityToCode[driver.nationality] || "UN";
            const FlagComponent = flags[countryCode as keyof typeof flags];
            const teamName = team
              ? (teamAssets[team.constructorId]?.name ?? team.name)
              : "—";

            return (
              <li
                key={driver.driverId}
                className="grid grid-cols-[2rem_minmax(0,1fr)_3.5rem] items-center gap-3 border-b px-4 py-2 last:border-b-0 hover:bg-muted/40 sm:grid-cols-[3rem_minmax(0,1fr)_5rem_11rem_5rem] sm:gap-4"
              >
                <span className="text-lg font-black italic">
                  {standing.position}
                </span>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground sm:h-12 sm:w-12 sm:text-sm">
                    {headshot ? (
                      <Image
                        fill
                        alt={`${driver.givenName} ${driver.familyName}`}
                        className="origin-top scale-110 object-cover object-top"
                        sizes="48px"
                        src={headshot}
                      />
                    ) : (
                      <span aria-hidden>
                        {driver.givenName[0]}
                        {driver.familyName[0]}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="leading-tight sm:truncate">
                      {driver.givenName} <b>{driver.familyName}</b>
                    </p>
                    <div className="mt-1 flex items-center gap-2 sm:hidden">
                      {FlagComponent && (
                        <FlagComponent
                          className="h-3 w-5 shrink-0 rounded ring-1 ring-black/10 dark:ring-white/20"
                          title={driver.nationality}
                        />
                      )}
                      <span className="truncate text-xs text-muted-foreground">
                        {teamName}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="hidden items-center sm:flex">
                  {FlagComponent && (
                    <FlagComponent
                      className="h-4 w-6 rounded ring-1 ring-black/10 dark:ring-white/20"
                      title={driver.nationality}
                    />
                  )}
                </span>
                <span className="hidden truncate text-sm sm:block">
                  {teamName}
                </span>
                <span className="text-right font-bold tabular-nums">
                  {standing.points}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
