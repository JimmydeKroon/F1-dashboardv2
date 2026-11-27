import type { F1Constructor, F1Driver } from "@/lib/f1";

import Image from "next/image";
import Link from "next/link";
import * as flags from "country-flag-icons/react/3x2";

import TeamLogo from "./teamlogo";

import { driverImages } from "@/lib/driverImages";
import { nationalityToCode } from "@/lib/nationalityMap";
import { teamAssets } from "@/lib/teamAssets";
import { cn } from "@/lib/utils";

interface DriverCardProps {
  driver: F1Driver;
  team: F1Constructor;
}

export default function DriverCard({ driver, team }: DriverCardProps) {
  const countryCode = nationalityToCode[driver.nationality] || "UN";
  const FlagComponent = flags[countryCode as keyof typeof flags];
  const headshot = driverImages[driver.driverId];
  const assets = teamAssets[team.constructorId];

  return (
    <Link
      className={cn(
        "relative block h-48 overflow-hidden rounded-xl outline-none transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-brand-main focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        assets?.dark ? "text-white" : "text-neutral-900",
      )}
      href={`/drivers/${driver.driverId}`}
      style={
        {
          backgroundColor: `var(--teamcolor-${team.constructorId})`,
        } as React.CSSProperties
      }
    >
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
          <div>
            <p className="text-2xl font-black italic leading-none opacity-80">
              {driver.permanentNumber ?? driver.code}
            </p>
            <h2 className="mt-2 text-lg leading-tight">
              {driver.givenName} <b>{driver.familyName}</b>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {FlagComponent && (
              <FlagComponent
                className="h-4 w-6 shrink-0 rounded"
                title={driver.nationality}
              />
            )}
            {assets && (
              <TeamLogo
                className={assets.logoClass}
                name={assets.name}
                src={assets.logo}
              />
            )}
          </div>
        </div>
        {headshot && (
          <div className="relative w-2/5 shrink-0">
            <Image
              fill
              alt={`${driver.givenName} ${driver.familyName}`}
              className="object-cover object-top"
              sizes="(max-width: 768px) 40vw, 200px"
              src={headshot}
            />
          </div>
        )}
      </div>
    </Link>
  );
}
