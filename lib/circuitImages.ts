/**
 * Circuit artwork, keyed by the Ergast circuitId. Only Silverstone is drawn so
 * far, so it doubles as the placeholder for circuits that have no picture yet.
 */
export const circuitImages: { [circuitId: string]: string } = {
  silverstone: "/img/circuits/silverstone.avif",
};

const FALLBACK_CIRCUIT_IMAGE = "/img/circuits/silverstone.avif";

export function getCircuitImage(circuitId: string): string {
  return circuitImages[circuitId] ?? FALLBACK_CIRCUIT_IMAGE;
}
