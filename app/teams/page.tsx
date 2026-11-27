import type { Metadata } from "next";

import TeamCard from "@/components/ui/teamcard";
import { SEASON, getConstructorStandings, getCurrentLineup } from "@/lib/f1";

export const metadata: Metadata = {
  title: "Teams",
};

export default async function Teams() {
  const [constructorStandings, lineup] = await Promise.all([
    getConstructorStandings(),
    getCurrentLineup(),
  ]);

  const teams = constructorStandings.map((standing) => {
    const drivers = lineup
      .filter(
        (entry) =>
          entry.team.constructorId === standing.Constructor.constructorId,
      )
      .map((entry) => entry.driver)
      .sort(
        (a, b) =>
          Number(a.permanentNumber ?? Number.MAX_SAFE_INTEGER) -
          Number(b.permanentNumber ?? Number.MAX_SAFE_INTEGER),
      );

    return {
      team: standing.Constructor,
      drivers,
    };
  });

  return (
    <>
      <h1 className="m-8 font-bold text-4xl">F1 teams {SEASON}</h1>
      <p className="mx-8 mb-12 text-muted-foreground">
        The formula 1 teams and their drivers for the {SEASON} season
      </p>
      <div className="mx-8 mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {teams.map((team) => (
          <TeamCard
            key={team.team.constructorId}
            drivers={team.drivers}
            team={team.team}
          />
        ))}
      </div>
    </>
  );
}
