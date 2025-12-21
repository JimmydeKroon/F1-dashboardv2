import Image from "next/image";
import * as flags from "country-flag-icons/react/3x2";

import { driverImages } from "@/lib/driverImages";
import { nationalityToCode } from "@/lib/nationalityMap";

interface DriverCardProps {
  driver: {
    driverId: string;
    permanentNumber: string;
    code: string;
    givenName: string;
    familyName: string;
    dateOfBirth: string;
    nationality: string;
    url: string;
  };
  team: {
    constructorId: string;
    name: string;
    nationality: string;
    url: string;
  };
}

export default function DriverCard({ driver, team }: DriverCardProps) {
  const countryCode = nationalityToCode[driver.nationality] || "UN";
  const FlagComponent = flags[countryCode as keyof typeof flags];

  return (
    <div
      className="rounded-xl grid grid-cols-2 grid-rows-4 max-h-48 overflow-hidden cursor-pointer"
      style={
        {
          backgroundColor: `var(--teamcolor-${team.constructorId.toLowerCase()})`,
        } as React.CSSProperties
      }
    >
      <h2 className="pl-4 pt-8 text-lg">
        {driver.givenName} <b>{driver.familyName}</b>
      </h2>
      <div className="p-4 col-start-1 row-start-3 w-8 h-6">
        {FlagComponent && <FlagComponent className="w-6 h-4 rounded" />}
      </div>
      <p className="pl-4 col-start-1 row-start-4">{team.name}</p>
      <Image
        alt="F1 driver picture"
        className="row-span-4 col-start-2 row-start-1"
        height={688}
        src={driverImages[driver.familyName.toLowerCase()]}
        width={200}
      />
    </div>
  );
}
