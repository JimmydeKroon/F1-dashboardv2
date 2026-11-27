interface TeamAssets {
  /** Preferred display name, falls back to the API name when missing. */
  name: string;
  logo: string;
  car: string;
  /** True when the team colour is dark enough to need white text. */
  dark?: boolean;
  /**
   * CSS filter that keeps the logo legible without a backdrop: some marks are
   * too close in tone to their own team colour to be readable as-is.
   */
  logoClass?: string;
  /**
   * Same idea for neutral page backgrounds, where a dark mark disappears in
   * dark mode instead of on its own team colour.
   */
  logoDarkClass?: string;
}

/**
 * All 2026 team artwork, keyed by the Ergast constructorId so the assets can be
 * looked up straight from the API response.
 */
export const teamAssets: { [constructorId: string]: TeamAssets } = {
  alpine: {
    name: "Alpine",
    logo: "/img/teamlogos/2026alpinelogo.svg",
    car: "/img/teamdecals/2026alpinecarright.avif",
    dark: true,
    logoClass: "brightness-0 invert",
    logoDarkClass: "dark:brightness-0 dark:invert",
  },
  aston_martin: {
    name: "Aston Martin",
    logo: "/img/teamlogos/2026astonmartinlogo.svg",
    car: "/img/teamdecals/2026astonmartincarright.avif",
    dark: true,
    logoClass: "brightness-0 invert",
  },
  audi: {
    name: "Audi",
    logo: "/img/teamlogos/2026audilogo.svg",
    car: "/img/teamdecals/2026audicarright.avif",
    dark: true,
    logoClass: "brightness-0 invert",
  },
  cadillac: {
    name: "Cadillac",
    logo: "/img/teamlogos/2026cadillaclogo.svg",
    car: "/img/teamdecals/2026cadillaccarright.avif",
    dark: true,
    logoClass: "brightness-0 invert",
    logoDarkClass: "dark:brightness-0 dark:invert",
  },
  ferrari: {
    name: "Ferrari",
    logo: "/img/teamlogos/2026ferrarilogo.svg",
    car: "/img/teamdecals/2026ferraricarright.avif",
    dark: true,
  },
  haas: {
    name: "Haas F1 Team",
    logo: "/img/teamlogos/2026haaslogo.svg",
    car: "/img/teamdecals/2026haasf1teamcarright.avif",
  },
  mclaren: {
    name: "McLaren",
    logo: "/img/teamlogos/2026mclarenlogo.svg",
    car: "/img/teamdecals/2026mclarencarright.avif",
    logoDarkClass: "dark:brightness-0 dark:invert",
  },
  mercedes: {
    name: "Mercedes",
    logo: "/img/teamlogos/2026mercedeslogo.svg",
    car: "/img/teamdecals/2026mercedescarright.avif",
  },
  rb: {
    name: "Racing Bulls",
    logo: "/img/teamlogos/2026racingbullslogo.svg",
    car: "/img/teamdecals/2026racingbullscarright.avif",
    logoClass: "brightness-0",
    logoDarkClass: "dark:brightness-0 dark:invert",
  },
  red_bull: {
    name: "Red Bull Racing",
    logo: "/img/teamlogos/2026redbulllogo.svg",
    car: "/img/teamdecals/2026redbullracingcarright.avif",
    dark: true,
  },
  williams: {
    name: "Williams",
    logo: "/img/teamlogos/2026williamslogo.svg",
    car: "/img/teamdecals/2026williamscarright.avif",
    dark: true,
    logoClass: "brightness-0 invert",
  },
};
