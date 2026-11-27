import type { Metadata } from "next";

import DriverCard from "@/components/ui/drivercard";
import {
  SEASON,
  getConstructorStandings,
  getCurrentLineup,
  getDriverStandings,
} from "@/lib/f1";

export const metadata: Metadata = {
  title: "Drivers",
};

export default async function Drivers() {
  const [standings, lineup, constructorStandings] = await Promise.all([
    getDriverStandings(),
    getCurrentLineup(),
    getConstructorStandings(),
  ]);

  // Only the drivers that are still on the grid, with their current team.
  const teamByDriver = new Map(
    lineup.map((entry) => [entry.driver.driverId, entry.team]),
  );

  const teamOrder = new Map(
    constructorStandings.map((standing, index) => [
      standing.Constructor.constructorId,
      index,
    ]),
  );

  const drivers = standings
    .filter((standing) => teamByDriver.has(standing.Driver.driverId))
    .sort(
      (a, b) =>
        (teamOrder.get(teamByDriver.get(a.Driver.driverId)!.constructorId) ??
          Number.MAX_SAFE_INTEGER) -
        (teamOrder.get(teamByDriver.get(b.Driver.driverId)!.constructorId) ??
          Number.MAX_SAFE_INTEGER),
    );

  return (
    <>
      <h1 className="m-8 font-bold text-4xl">F1 drivers {SEASON}</h1>
      <p className="mx-8 mb-12 text-muted-foreground">
        The formula 1 drivers for the {SEASON} season
      </p>
      <div className="mx-8 mb-12 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {drivers.map((standing) => (
          <DriverCard
            key={standing.Driver.driverId}
            driver={standing.Driver}
            team={teamByDriver.get(standing.Driver.driverId)!}
          />
        ))}
      </div>
    </>
  );
}
