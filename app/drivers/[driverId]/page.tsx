import type { Metadata } from "next";

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import * as flags from "country-flag-icons/react/3x2";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import CareerStats from "@/components/ui/careerstats";
import TeamLogo from "@/components/ui/teamlogo";
import { driverImages } from "@/lib/driverImages";
import { SEASON, getCurrentLineup, getDriver } from "@/lib/f1";
import { nationalityToCode } from "@/lib/nationalityMap";
import { teamAssets } from "@/lib/teamAssets";
import { cn } from "@/lib/utils";
import { getWikiProfile } from "@/lib/wikipedia";

interface DriverPageProps {
  params: Promise<{ driverId: string }>;
}

export async function generateMetadata({
  params,
}: DriverPageProps): Promise<Metadata> {
  const { driverId } = await params;
  const driver = await getDriver(driverId);

  return {
    title: driver ? `${driver.givenName} ${driver.familyName}` : "Driver",
  };
}

export default async function DriverPage({ params }: DriverPageProps) {
  const { driverId } = await params;
  const [driver, lineup] = await Promise.all([
    getDriver(driverId),
    getCurrentLineup(),
  ]);

  if (!driver) {
    notFound();
  }

  const team =
    lineup.find((entry) => entry.driver.driverId === driver.driverId)?.team ??
    null;
  const assets = team ? teamAssets[team.constructorId] : undefined;
  const headshot = driverImages[driver.driverId];
  const code = nationalityToCode[driver.nationality] || "UN";
  const Flag = flags[code as keyof typeof flags];
  const wiki = await getWikiProfile(driver.url, "driver");

  return (
    <div className="mx-8 mb-12">
      <Link
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        href="/drivers"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
        All drivers
      </Link>

      <header
        className={cn(
          "mt-4 overflow-hidden rounded-2xl",
          assets?.dark ? "text-white" : "text-neutral-900",
        )}
        style={
          {
            backgroundColor: team
              ? `var(--teamcolor-${team.constructorId})`
              : "var(--teamcolor-haas)",
          } as React.CSSProperties
        }
      >
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-5 p-6 sm:p-8">
            <div>
              <p className="text-5xl font-black italic leading-none opacity-80 sm:text-6xl">
                {driver.permanentNumber ?? driver.code}
              </p>
              <h1 className="mt-2 text-3xl font-black leading-[0.95] sm:text-5xl">
                {driver.givenName} {driver.familyName}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {Flag && (
                <Flag
                  className="h-4 w-6 shrink-0 rounded-sm ring-1 ring-black/10"
                  title={driver.nationality}
                />
              )}
              <span>{driver.nationality}</span>
              {team && (
                <>
                  <span aria-hidden className="opacity-40">
                    ·
                  </span>
                  {assets && (
                    <TeamLogo
                      className={assets.logoClass}
                      name={assets.name}
                      src={assets.logo}
                    />
                  )}
                  <Link
                    className="font-semibold underline-offset-4 hover:underline"
                    href={`/teams/${team.constructorId}`}
                  >
                    {assets?.name ?? team.name}
                  </Link>
                </>
              )}
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-60">
              {SEASON} season
            </p>
          </div>
          {headshot && (
            <div className="relative h-44 w-28 shrink-0 sm:h-64 sm:w-52">
              <Image
                fill
                priority
                alt={`${driver.givenName} ${driver.familyName}`}
                className="object-cover object-top"
                sizes="(max-width: 640px) 112px, 208px"
                src={headshot}
              />
            </div>
          )}
        </div>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="min-w-0">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            About {driver.familyName}
          </h2>
          {wiki?.summary ? (
            <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
              {wiki.summary}
            </p>
          ) : (
            <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
              The Wikipedia biography for this driver could not be loaded right
              now. The career statistics beside it are read from the same page,
              so they may be missing as well.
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

        {wiki && wiki.stats.length > 0 && (
          <aside className="flex flex-col gap-6">
            <CareerStats stats={wiki.stats} />
          </aside>
        )}
      </div>
    </div>
  );
}
