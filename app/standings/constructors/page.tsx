import type { Metadata } from "next";

import TeamLogo from "@/components/ui/teamlogo";
import { SEASON, getConstructorStandings } from "@/lib/f1";
import { teamAssets } from "@/lib/teamAssets";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Constructors standings",
};

export default async function ConstructorStandingsPage() {
  const standings = await getConstructorStandings();

  return (
    <>
      <h1 className="m-8 font-bold text-4xl">
        Constructors standings {SEASON}
      </h1>
      <p className="mx-8 mb-8 text-muted-foreground">
        The formula 1 constructors championship standings for the {SEASON}{" "}
        season
      </p>
      <div className="mx-8 mb-12 overflow-hidden rounded-xl border">
        <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_4rem] items-center gap-3 border-b bg-muted/50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid-cols-[3rem_minmax(0,1fr)_5rem] sm:gap-4">
          <span>Pos</span>
          <span>Team</span>
          <span className="text-right">Points</span>
        </div>
        <ul>
          {standings.map((standing) => {
            const team = standing.Constructor;
            const assets = teamAssets[team.constructorId];

            return (
              <li
                key={team.constructorId}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)_4rem] items-center gap-3 border-b px-4 py-2 last:border-b-0 hover:bg-muted/40 sm:grid-cols-[3rem_minmax(0,1fr)_5rem] sm:gap-4"
              >
                <span className="text-lg font-black italic">
                  {standing.position}
                </span>
                <div className="flex min-w-0 items-center gap-3 lg:gap-6">
                  <span className="flex h-7 w-14 shrink-0 items-center sm:w-20">
                    {assets && (
                      <TeamLogo
                        className={cn("max-w-full", assets.logoDarkClass)}
                        name={assets.name}
                        src={assets.logo}
                      />
                    )}
                  </span>
                  <span className="min-w-0 text-sm font-semibold leading-tight sm:truncate sm:text-base">
                    {assets?.name ?? team.name}
                  </span>
                </div>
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
