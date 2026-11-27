import type { Metadata } from "next";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import CareerStats from "@/components/ui/careerstats";
import TeamLogo from "@/components/ui/teamlogo";
import { driverImages } from "@/lib/driverImages";
import { SEASON, getConstructor, getCurrentLineup } from "@/lib/f1";
import { teamAssets } from "@/lib/teamAssets";
import { cn } from "@/lib/utils";
import { getWikiProfile } from "@/lib/wikipedia";

interface TeamPageProps {
  params: Promise<{ constructorId: string }>;
}

export async function generateMetadata({
  params,
}: TeamPageProps): Promise<Metadata> {
  const { constructorId } = await params;
  const team = await getConstructor(constructorId);

  return {
    title: team ? (teamAssets[team.constructorId]?.name ?? team.name) : "Team",
  };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { constructorId } = await params;
  const [team, lineup] = await Promise.all([
    getConstructor(constructorId),
    getCurrentLineup(),
  ]);

  if (!team) {
    notFound();
  }

  const assets = teamAssets[team.constructorId];
  const name = assets?.name ?? team.name;
  const drivers = lineup
    .filter((entry) => entry.team.constructorId === team.constructorId)
    .map((entry) => entry.driver)
    .sort(
      (a, b) =>
        Number(a.permanentNumber ?? Number.MAX_SAFE_INTEGER) -
        Number(b.permanentNumber ?? Number.MAX_SAFE_INTEGER),
    );
  const wiki = await getWikiProfile(team.url, "team");

  return (
    <div className="mx-8 mb-12">
      <Link
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        href="/teams"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
        All teams
      </Link>

      <header
        className={cn(
          "mt-4 overflow-hidden rounded-2xl",
          assets?.dark ? "text-white" : "text-neutral-900",
        )}
        style={
          {
            backgroundColor: `var(--teamcolor-${team.constructorId})`,
          } as React.CSSProperties
        }
      >
        <div className="flex flex-col gap-5 px-6 pb-0 pt-6 sm:px-8 sm:pt-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {assets && (
              <TeamLogo
                className={cn(assets.logoClass, "h-12 sm:h-14")}
                name={name}
                size="lg"
                src={assets.logo}
              />
            )}
            <h1 className="text-3xl font-black leading-none sm:text-4xl">
              {name}
            </h1>
            <p className="text-sm opacity-80">
              {team.nationality} team · {SEASON} season
            </p>
          </div>
          {assets && (
            <div className="relative h-24 w-full sm:h-28">
              <Image
                fill
                priority
                alt={`${name} car`}
                className="object-contain object-left"
                sizes="(max-width: 1024px) 100vw, 900px"
                src={assets.car}
              />
            </div>
          )}
        </div>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              About {name}
            </h2>
            {wiki?.summary ? (
              <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
                {wiki.summary}
              </p>
            ) : (
              <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
                The Wikipedia page for this team could not be loaded right now,
                so the biography and career statistics are missing.
              </p>
            )}
            {wiki && (
              <a
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-main transition-opacity hover:opacity-80"
                href={wiki.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                Read the full article on Wikipedia
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            )}
          </section>

          {drivers.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {SEASON} drivers
              </h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {drivers.map((driver) => {
                  const headshot = driverImages[driver.driverId];

                  return (
                    <li key={driver.driverId}>
                      <Link
                        className="flex items-center gap-4 rounded-xl border p-3 transition-colors hover:bg-muted"
                        href={`/drivers/${driver.driverId}`}
                      >
                        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                          {headshot ? (
                            <Image
                              fill
                              alt=""
                              className="scale-110 object-cover object-top"
                              sizes="56px"
                              src={headshot}
                            />
                          ) : (
                            <span className="text-sm font-semibold text-muted-foreground">
                              {driver.givenName[0]}
                              {driver.familyName[0]}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {driver.givenName} {driver.familyName}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {driver.permanentNumber
                              ? `No. ${driver.permanentNumber}`
                              : driver.code}{" "}
                            · {driver.nationality}
                          </span>
                        </span>
                        <ArrowRight
                          aria-hidden
                          className="ml-auto h-4 w-4 shrink-0 text-muted-foreground"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-6">
          {wiki && wiki.stats.length > 0 && <CareerStats stats={wiki.stats} />}
          {wiki && wiki.facts.length > 0 && (
            <section className="rounded-2xl border p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Team profile
              </h2>
              <dl className="mt-5 flex flex-col gap-4">
                {wiki.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
