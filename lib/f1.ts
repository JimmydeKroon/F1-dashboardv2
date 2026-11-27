const API_BASE = "https://api.jolpi.ca/ergast/f1";

/**
 * Jolpica requires every client to identify itself with an app name and a
 * version. Node's fetch sends no user agent at all, and from a datacentre (a
 * Vercel function, for instance) that is answered with a 403, so the header is
 * set for every request.
 */
const USER_AGENT = "F1Dashboard/0.1 (Next.js formula 1 dashboard)";

/**
 * The API allows a handful of requests a second, shared by every visitor, so
 * responses are held for a few minutes instead of being refetched per render.
 */
const REVALIDATE_SECONDS = 300;

export const SEASON = 2026;

export interface F1Driver {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  nationality: string;
  url: string;
}

export interface F1Constructor {
  constructorId: string;
  name: string;
  nationality: string;
  url: string;
}

export interface F1Circuit {
  circuitId: string;
  url: string;
  circuitName: string;
  Location: {
    lat: string;
    long: string;
    locality: string;
    country: string;
  };
}

interface SessionTime {
  date: string;
  time?: string;
}

export interface F1Race {
  season: string;
  round: string;
  url: string;
  raceName: string;
  Circuit: F1Circuit;
  date: string;
  time?: string;
  FirstPractice?: SessionTime;
  SecondPractice?: SessionTime;
  ThirdPractice?: SessionTime;
  SprintQualifying?: SessionTime;
  SprintShootout?: SessionTime;
  Sprint?: SessionTime;
  Qualifying?: SessionTime;
}

/** One on-track session of a race weekend, as an absolute start time. */
export interface RaceSession {
  name: string;
  start: string;
}

export interface UpcomingRace {
  race: F1Race;
  /** Every session of the weekend, in order. */
  sessions: RaceSession[];
}

export interface DriverStanding {
  position: string;
  positionText: string;
  points: string;
  wins: string;
  Driver: F1Driver;
  Constructors: F1Constructor[];
}

export interface ConstructorStanding {
  position: string;
  positionText: string;
  points: string;
  wins: string;
  Constructor: F1Constructor;
}

/** A driver together with the team they currently race for. */
export interface LineupEntry {
  driver: F1Driver;
  team: F1Constructor;
}

interface DriverStandingsResponse {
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

interface ConstructorStandingsResponse {
  MRData: {
    StandingsTable: {
      StandingsLists: Array<{
        season: string;
        round: string;
        ConstructorStandings: ConstructorStanding[];
      }>;
    };
  };
}

interface RacesResponse {
  MRData: {
    RaceTable: {
      season: string;
      Races: F1Race[];
    };
  };
}

interface LastResultsResponse {
  MRData: {
    RaceTable: {
      Races: Array<{
        season: string;
        round: string;
        raceName: string;
        Results: Array<{
          Driver: F1Driver;
          Constructor: F1Constructor;
        }>;
      }>;
    };
  };
}

interface DriverResponse {
  MRData: {
    DriverTable: {
      Drivers: F1Driver[];
    };
  };
}

interface ConstructorResponse {
  MRData: {
    ConstructorTable: {
      Constructors: F1Constructor[];
    };
  };
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "User-Agent": USER_AGENT },
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${path} (${res.status})`);
  }

  return (await res.json()) as T;
}

export async function getDriverStandings(): Promise<DriverStanding[]> {
  const data = await fetchJson<DriverStandingsResponse>(
    `/${SEASON}/driverstandings/?limit=40`,
  );

  return data.MRData.StandingsTable.StandingsLists[0]?.DriverStandings ?? [];
}

export async function getConstructorStandings(): Promise<
  ConstructorStanding[]
> {
  const data = await fetchJson<ConstructorStandingsResponse>(
    `/${SEASON}/constructorstandings/`,
  );

  return (
    data.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings ?? []
  );
}

export async function getSeasonRaces(): Promise<F1Race[]> {
  const data = await fetchJson<RacesResponse>(`/${SEASON}/races/?limit=40`);

  return data.MRData.RaceTable.Races;
}

/** A single driver of the current season, for their own page. */
export async function getDriver(driverId: string): Promise<F1Driver | null> {
  const data = await fetchJson<DriverResponse>(
    `/${SEASON}/drivers/${encodeURIComponent(driverId)}/`,
  );

  return data.MRData.DriverTable.Drivers[0] ?? null;
}

/** A single team of the current season, for its own page. */
export async function getConstructor(
  constructorId: string,
): Promise<F1Constructor | null> {
  const data = await fetchJson<ConstructorResponse>(
    `/${SEASON}/constructors/${encodeURIComponent(constructorId)}/`,
  );

  return data.MRData.ConstructorTable.Constructors[0] ?? null;
}

function sessionStart(session: SessionTime): string | null {
  if (!session?.date) {
    return null;
  }

  const time = session.time ?? "00:00:00Z";
  const utc = time.endsWith("Z") ? time : `${time}Z`;
  const start = new Date(`${session.date}T${utc}`);

  return Number.isNaN(start.getTime()) ? null : start.toISOString();
}

/**
 * Turns the session times of a race weekend into one ordered list. A sprint
 * weekend has sprint qualifying and the sprint instead of two practice
 * sessions, which the API already reflects by only sending the sessions it
 * actually runs.
 */
export function getRaceSessions(race: F1Race): RaceSession[] {
  const candidates: Array<[keyof F1Race, string]> = [
    ["FirstPractice", "Free practice 1"],
    ["SecondPractice", "Free practice 2"],
    ["ThirdPractice", "Free practice 3"],
    ["SprintQualifying", "Sprint qualifying"],
    // Older sprint weekends name the same session SprintShootout.
    ["SprintShootout", "Sprint qualifying"],
    ["Sprint", "Sprint"],
    ["Qualifying", "Qualifying"],
  ];

  const sessions: RaceSession[] = [];

  for (const [key, name] of candidates) {
    const start = sessionStart(race[key] as SessionTime);

    // A sprint weekend sends both keys for sprint qualifying; keep the first.
    if (start && !sessions.some((session) => session.name === name)) {
      sessions.push({ name, start });
    }
  }

  const raceStart = sessionStart(race);

  if (raceStart) {
    sessions.push({ name: "Race", start: raceStart });
  }

  return sessions.sort((a, b) => a.start.localeCompare(b.start));
}

/** The start of the grand prix itself, rather than of the whole weekend. */
export function getRaceStart(race: F1Race): string | null {
  return sessionStart(race);
}

/**
 * The next race weekends that still have a session to run, in calendar order.
 * Looking at the race date alone would skip a weekend that is already under
 * way, so every session is considered.
 */
export async function getUpcomingRaces(count = 3): Promise<UpcomingRace[]> {
  const races = await getSeasonRaces();
  const now = Date.now();
  const upcoming: UpcomingRace[] = [];

  for (const race of races) {
    const sessions = getRaceSessions(race);

    if (sessions.some((session) => Date.parse(session.start) > now)) {
      upcoming.push({ race, sessions });

      if (upcoming.length === count) {
        break;
      }
    }
  }

  return upcoming;
}

export async function getUpcomingRace(): Promise<UpcomingRace | null> {
  const [next] = await getUpcomingRaces(1);

  return next ?? null;
}

/**
 * The standings only tell us which teams a driver has raced for, not the team
 * they are racing for right now, so the latest race entry list is the source
 * of truth for the current line-up.
 */
export async function getCurrentLineup(): Promise<LineupEntry[]> {
  const data = await fetchJson<LastResultsResponse>(
    `/${SEASON}/last/results/?limit=40`,
  );

  const lastRace = data.MRData.RaceTable.Races[0];

  if (!lastRace) {
    return [];
  }

  return lastRace.Results.map((result) => ({
    driver: result.Driver,
    team: result.Constructor,
  }));
}
