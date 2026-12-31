import { AwardFlightOffer, LiveFlightSearch } from "@/lib/live-search-types";
import { SearchProviderError } from "./errors";

type JsonObject = Record<string, unknown>;

function object(value: unknown): JsonObject | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : undefined;
}

function field(record: JsonObject, ...names: string[]): unknown {
  for (const name of names) {
    if (record[name] !== undefined && record[name] !== null) return record[name];
    const foundName = Object.keys(record).find(
      (key) => key.toLowerCase() === name.toLowerCase(),
    );
    if (foundName) return record[foundName];
  }
  return undefined;
}

function text(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

function number(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function awardSearchUrl(search: LiveFlightSearch): string {
  const params = new URLSearchParams({
    origin: search.origin,
    destination: search.destination,
    startDate: search.departureDate,
  });
  return `https://seats.aero/search?${params.toString()}`;
}

function cabinMatches(result: string, requested: LiveFlightSearch["cabin"]): boolean {
  const cabin = result.toLowerCase();
  const matches: Record<LiveFlightSearch["cabin"], string[]> = {
    ECONOMY: ["economy", "y", "coach"],
    PREMIUM_ECONOMY: ["premium economy", "premium", "w"],
    BUSINESS: ["business", "j", "c"],
    FIRST: ["first", "f"],
  };
  return matches[requested].some((value) => cabin === value || cabin.includes(value));
}

function mapAward(
  value: unknown,
  search: LiveFlightSearch,
  checkedAt: string,
): AwardFlightOffer | undefined {
  const row = object(value);
  if (!row) return undefined;

  const miles = number(
    field(row, "MileageCost", "mileageCost", "PointsCost", "pointsCost"),
  );
  const departureDate = text(field(row, "Date", "date", "DepartureDate"));
  if (miles === null || miles <= 0 || !departureDate) return undefined;

  const route = text(field(row, "Route", "route"));
  const direct = field(row, "Direct", "direct");
  const taxes = number(field(row, "TotalTaxes", "totalTaxes", "Taxes", "taxes"));
  const lastSeen = text(
    field(row, "UpdatedAt", "updatedAt", "LastSeen", "lastSeen", "FoundAt"),
  );

  return {
    id:
      text(field(row, "ID", "Id", "id")) ??
      `${text(field(row, "SourceName", "sourceName", "Source")) ?? "award"}-${departureDate}-${miles}`,
    program:
      text(field(row, "SourceName", "sourceName", "SourceProgram", "Source")) ??
      "Loyalty program not specified",
    airline:
      text(field(row, "Airline", "airline", "Source")) ??
      "Operating airline not specified",
    origin:
      text(field(row, "OriginAirport", "originAirport")) ??
      route?.split("-")[0] ??
      search.origin,
    destination:
      text(field(row, "DestinationAirport", "destinationAirport")) ??
      route?.split("-")[1] ??
      search.destination,
    departureDate,
    cabin: text(field(row, "Cabin", "cabin")) ?? search.cabin.replaceAll("_", " "),
    miles,
    totalMiles: miles * search.adults,
    passengers: search.adults,
    availableSeats: number(field(row, "AvailableSeats", "availableSeats")),
    taxes,
    taxesCurrency: text(field(row, "TaxesCurrency", "Currency", "currency")),
    direct: typeof direct === "boolean" ? direct : null,
    flightNumbers: text(field(row, "FlightNumbers", "flightNumbers")),
    lastSeen,
    provider: "Seats.aero",
    checkedAt,
    searchUrl: awardSearchUrl(search),
  };
}

export async function searchSeatsAeroAwards(
  search: LiveFlightSearch,
): Promise<AwardFlightOffer[]> {
  const apiKey = process.env.SEATS_AERO_API_KEY;
  if (!apiKey) {
    throw new SearchProviderError(
      "Seats.aero",
      "Seats.aero award-search credentials are not configured.",
      503,
    );
  }

  const params = new URLSearchParams({
    origin: search.origin,
    destination: search.destination,
    start_date: search.departureDate,
    end_date: search.departureDate,
    take: "50",
  });
  let response: Response;
  try {
    response = await fetch(
      `https://seats.aero/partnerapi/search?${params.toString()}`,
      {
        headers: { "Partner-Authorization": `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(20_000),
        cache: "no-store",
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SearchProviderError("Seats.aero", "Award search timed out.");
    }
    throw new SearchProviderError(
      "Seats.aero",
      "Could not connect to the award search provider.",
    );
  }

  const body: unknown = await response.json().catch(async () => ({
    message: (await response.text().catch(() => "")).slice(0, 500),
  }));
  if (!response.ok) {
    throw new SearchProviderError(
      "Seats.aero",
      response.status === 401 || response.status === 403
        ? "Seats.aero rejected the API key. Check the partner API access and key."
        : `Seats.aero returned an error (HTTP ${response.status}).`,
    );
  }

  const responseObject = object(body);
  const rows = Array.isArray(body)
    ? body
    : Array.isArray(responseObject?.data)
      ? responseObject.data
      : null;
  if (!rows) {
    throw new SearchProviderError(
      "Seats.aero",
      "Seats.aero returned an unexpected award-search response.",
    );
  }

  const checkedAt = new Date().toISOString();
  return rows
    .map((row) => mapAward(row, search, checkedAt))
    .filter((offer): offer is AwardFlightOffer => Boolean(offer))
    .filter((offer) => cabinMatches(offer.cabin, search.cabin))
    .filter(
      (offer) =>
        offer.availableSeats === null || offer.availableSeats >= search.adults,
    )
    .filter((offer) => {
      const match = /^\d{4}-\d{2}-\d{2}/.exec(offer.departureDate);
      return !match || match[0] === search.departureDate;
    })
    .sort((left, right) => {
      if (left.miles !== right.miles) return left.miles - right.miles;
      return (left.taxes ?? Number.POSITIVE_INFINITY) -
        (right.taxes ?? Number.POSITIVE_INFINITY);
    })
    .slice(0, 50);
}
