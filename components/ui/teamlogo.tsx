import Image from "next/image";

import { cn } from "@/lib/utils";

interface TeamLogoProps {
  src: string;
  name: string;
  size?: "sm" | "lg";
  /** Per-team filter from teamAssets, used when the mark clashes with the livery. */
  className?: string;
}

export default function TeamLogo({
  src,
  name,
  size = "sm",
  className,
}: TeamLogoProps) {
  return (
    <Image
      unoptimized
      alt={`${name} logo`}
      className={cn(
        "w-auto shrink-0 object-contain",
        size === "lg" ? "h-12 max-w-[160px]" : "h-7 max-w-[100px]",
        className,
      )}
      height={112}
      src={src}
      width={112}
    />
  );
}
