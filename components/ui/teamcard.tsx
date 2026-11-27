import type { F1Constructor, F1Driver } from "@/lib/f1";

import Image from "next/image";
import Link from "next/link";

import TeamLogo from "./teamlogo";

import { driverImages } from "@/lib/driverImages";
import { teamAssets } from "@/lib/teamAssets";
import { cn } from "@/lib/utils";

interface TeamCardProps {
  team: F1Constructor;
  drivers: F1Driver[];
}

function TeamDriver({ driver }: { driver: F1Driver }) {
  const headshot = driverImages[driver.driverId];

  return (
    <div className="flex min-w-0 items-end gap-3">
      <div className="relative h-16 w-12 shrink-0 sm:h-20 sm:w-14">
        {headshot && (
          <Image
            fill
            alt={`${driver.givenName} ${driver.familyName}`}
            className="object-cover object-top"
            sizes="56px"
            src={headshot}
          />
        )}
      </div>
      <div className="min-w-0 pb-1">
        <p className="text-xs font-bold italic leading-none">
          {driver.permanentNumber ?? driver.code}
        </p>
        <p className="mt-1 text-sm font-medium leading-tight">
          {driver.givenName} <b>{driver.familyName}</b>
        </p>
      </div>
    </div>
  );
}

export default function TeamCard({ team, drivers }: TeamCardProps) {
  const assets = teamAssets[team.constructorId];

  return (
    <Link
      className={cn(
        "relative flex overflow-hidden rounded-2xl outline-none transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-brand-main focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        assets?.dark ? "text-white" : "text-neutral-900",
      )}
      href={`/teams/${team.constructorId}`}
      style={
        {
          backgroundColor: `var(--teamcolor-${team.constructorId})`,
        } as React.CSSProperties
      }
    >
      <div className="flex min-w-0 flex-1 flex-col px-4 pb-4 pt-6 sm:px-6">
        <div className="flex items-center gap-3 sm:gap-4">
          {assets && (
            <TeamLogo
              className={cn(
                assets.logoClass,
                "h-9 max-w-[5rem] sm:h-12 sm:max-w-[10rem]",
              )}
              name={assets.name}
              size="lg"
              src={assets.logo}
            />
          )}
          <h2 className="min-w-0 flex-1 text-lg font-bold leading-tight sm:text-2xl">
            {assets?.name ?? team.name}
          </h2>
        </div>
        {assets && (
          <div className="relative mt-3 min-h-20 flex-1 sm:min-h-24">
            <Image
              fill
              alt={`${assets.name} 2026 car`}
              className="object-contain object-left"
              sizes="(max-width: 1024px) 100vw, 600px"
              src={assets.car}
            />
          </div>
        )}
      </div>
      <div className="flex w-36 shrink-0 flex-col justify-center gap-5 py-6 pr-4 sm:w-48 sm:gap-6 sm:pr-6">
        {drivers.map((driver) => (
          <TeamDriver key={driver.driverId} driver={driver} />
        ))}
      </div>
    </Link>
  );
}
