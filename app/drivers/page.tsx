import DriverCard from "@/components/ui/drivercard";

interface Driver {
  driverId: string;
  permanentNumber: string;
  code: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  nationality: string;
  url: string;
}

interface Constructor {
  constructorId: string;
  name: string;
  nationality: string;
  url: string;
}

interface DriverStanding {
  position: string;
  positionText: string;
  points: string;
  wins: string;
  Driver: Driver;
  Constructors: Constructor[];
}

interface F1StandingsResponse {
  MRData: {
    StandingsTable: {
      StandingsLists: Array<{
        season: string;
        round: string;
        DriverStandings: DriverStanding[];
      }>;
    };
  };
}

export default async function Drivers() {
  const res = await fetch(
    "https://api.jolpi.ca/ergast/f1/2025/driverstandings/",
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch driver standings");
  }

  const data: F1StandingsResponse = await res.json();
  const driverStandings =
    data.MRData.StandingsTable.StandingsLists[0].DriverStandings;

  const filteredStandings = driverStandings.filter(
    (standing) => standing.Driver.driverId !== "doohan"
  );

  const teamOrder = [
    "Red Bull",
    "McLaren",
    "Ferrari",
    "Mercedes",
    "Aston Martin",
    "Alpine F1 Team",
    "Haas F1 Team",
    "RB F1 Team",
    "Williams",
    "Sauber",
  ];

  const sortedByTeam = filteredStandings.sort((a, b) => {
    const teamA = a.Constructors[a.Constructors.length - 1].name;
    const teamB = b.Constructors[b.Constructors.length - 1].name;
    const indexA = teamOrder.indexOf(teamA);
    const indexB = teamOrder.indexOf(teamB);

    // In case a new team gets added that is not part of the list this adds it to the end
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;

    return indexA - indexB;
  });

  return (
    <>
      <h1 className="m-8 font-bold text-4xl">F1 drivers 2025</h1>
      <p className="mx-8 mb-12 text-muted-foreground">
        The formula 1 drivers for the 2025 season
      </p>
      <div className="mx-8 mb-12 grid grid-cols-1 grid-rows-20 lg:grid-cols-2 lg:grid-rows-10 2xl:grid-cols-4 2xl:grid-rows-5 gap-8">
        {sortedByTeam.map((standing) => (
          <DriverCard
            key={standing.Driver.driverId}
            driver={standing.Driver}
            team={standing.Constructors[standing.Constructors.length - 1]}
          />
        ))}
      </div>
    </>
  );
}
