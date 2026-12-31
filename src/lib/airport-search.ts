import { airports } from "@nwpr/airport-codes";
import type { AirportSuggestion } from "./airport-types";
export { findExactAirportMatch } from "./airport-matching";

const metroAreaByCity: Record<string, string> = {
  newark: "New York",
};

const searchableAirports: AirportSuggestion[] = airports.flatMap((airport) => {
  if (
    airport.type !== "airport" ||
    !airport.iata ||
    !/^[A-Z]{3}$/.test(airport.iata) ||
    !airport.city ||
    !airport.name ||
    /heliport|seaplane/i.test(airport.name)
  ) {
    return [];
  }

  const metroArea = metroAreaByCity[airport.city.toLowerCase()];
  return [
    {
      id: airport.id,
      iata: airport.iata,
      city: airport.city,
      name: airport.name,
      country: airport.country ?? "",
      ...(metroArea ? { metroArea } : {}),
    },
  ];
});

function relevance(
  airport: AirportSuggestion,
  query: string,
  uppercaseIataQuery: boolean,
): number {
  const code = airport.iata.toLowerCase();
  const city = airport.city.toLowerCase();
  const name = airport.name.toLowerCase();
  const country = airport.country.toLowerCase();
  const metroArea = airport.metroArea?.toLowerCase();

  if (code === query) return uppercaseIataQuery ? 0 : 5;
  if (city === query) return 1;
  if (metroArea === query) return 1;
  if (city.startsWith(query)) return 2;
  if (metroArea?.startsWith(query)) return 2;
  if (name.startsWith(query)) return 3;
  if (code.startsWith(query)) return 4;
  if (city.includes(query)) return 5;
  if (name.includes(query)) return 6;
  if (country.includes(query)) return 7;
  return Number.POSITIVE_INFINITY;
}

export function searchAirports(query: string): AirportSuggestion[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];
  const uppercaseIataQuery = /^[A-Z]{3}$/.test(query.trim());

  return searchableAirports
    .map((airport) => ({
      airport,
      score: relevance(airport, normalized, uppercaseIataQuery),
    }))
    .filter(({ score }) => Number.isFinite(score))
    .sort(
      (left, right) =>
        left.score - right.score ||
        Number(
          !left.airport.name
            .toLowerCase()
            .includes(left.airport.city.toLowerCase()),
        ) -
          Number(
            !right.airport.name
              .toLowerCase()
              .includes(right.airport.city.toLowerCase()),
          ) ||
        left.airport.city.localeCompare(right.airport.city) ||
        left.airport.name.localeCompare(right.airport.name),
    )
    .slice(0, 8)
    .map(({ airport }) => airport);
}
