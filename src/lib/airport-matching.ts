import type { AirportSuggestion } from "./airport-types";

export function findExactAirportMatch(
  query: string,
  suggestions: AirportSuggestion[],
): AirportSuggestion | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const exactCode = suggestions.filter(
    (airport) => airport.iata.toLowerCase() === normalized,
  );
  if (exactCode.length === 1 && /^[A-Z]{3}$/.test(query.trim())) {
    return exactCode[0] ?? null;
  }

  const exactName = suggestions.filter(
    (airport) => airport.name.toLowerCase() === normalized,
  );
  if (exactName.length === 1) return exactName[0];

  const exactCity = suggestions.filter(
    (airport) =>
      airport.city.toLowerCase() === normalized ||
      airport.metroArea?.toLowerCase() === normalized,
  );
  if (exactCity.length === 1) return exactCity[0];
  if (exactCity.length > 1) {
    const cityNamedAirports = exactCity.filter((airport) =>
      airport.name.toLowerCase().includes(normalized),
    );
    if (cityNamedAirports.length === 1) return cityNamedAirports[0] ?? null;
  }

  return null;
}
