import { CashFlightOffer, LiveFlightSearch } from "@/lib/live-search-types";
import { SearchProviderError } from "./errors";

type JsonObject = Record<string, unknown>;

const AMADEUS_TEST_URL = "https://test.api.amadeus.com";
const AMADEUS_PRODUCTION_URL = "https://api.amadeus.com";

function object(value: unknown): JsonObject | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function numericValue(value: unknown): number | undefined {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function formatDuration(value: unknown): string {
  if (typeof value !== "string") return "Duration unavailable";
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(value);
  if (!match) return value;
  const hours = match[1] ? `${match[1]}h` : "";
  const minutes = match[2] ? ` ${match[2]}m` : "";
  return `${hours}${minutes}`.trim() || "Duration unavailable";
}

function bookingSearchUrl(search: LiveFlightSearch): string {
  const query = [
    `Flights from ${search.origin} to ${search.destination}`,
    `on ${search.departureDate}`,
    search.returnDate ? `return ${search.returnDate}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(query)}`;
}

async function readJson(response: Response): Promise<JsonObject> {
  const body: unknown = await response.json().catch(() => ({}));
  return object(body) ?? {};
}

function providerError(body: JsonObject, status: number): SearchProviderError {
  const errors = Array.isArray(body.errors) ? body.errors : [];
  const firstError = object(errors[0]);
  const detail =
    stringValue(firstError?.detail) ??
    stringValue(firstError?.title) ??
    "The flight search provider could not complete the request.";
  return new SearchProviderError(
    "Amadeus",
    status === 401 || status === 403
      ? "Amadeus rejected the credentials. Check the API key, secret, and environment."
      : detail,
  );
}

async function getAccessToken(baseUrl: string): Promise<string> {
  const clientId = process.env.AMADEUS_CLIENT_ID;
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new SearchProviderError(
      "Amadeus",
      "Amadeus credentials are not configured.",
      503,
    );
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/v1/security/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SearchProviderError("Amadeus", "Amadeus authentication timed out.");
    }
    throw new SearchProviderError(
      "Amadeus",
      "Could not connect to Amadeus authentication.",
    );
  }

  const body = await readJson(response);
  if (!response.ok) throw providerError(body, response.status);

  const token = stringValue(body.access_token);
  if (!token) {
    throw new SearchProviderError(
      "Amadeus",
      "Amadeus returned an invalid authentication response.",
    );
  }
  return token;
}

function mapOffer(
  value: unknown,
  carriers: JsonObject,
  search: LiveFlightSearch,
  environment: "test" | "production",
  checkedAt: string,
): CashFlightOffer | undefined {
  const offer = object(value);
  if (!offer || !Array.isArray(offer.itineraries)) return undefined;
  const firstItinerary = object(offer.itineraries[0]);
  const itineraries = offer.itineraries.map(object).filter(
    (itinerary): itinerary is JsonObject => Boolean(itinerary),
  );
  const firstSegments = firstItinerary?.segments;
  if (!Array.isArray(firstSegments) || firstSegments.length === 0) return undefined;
  const segments = firstSegments.map(object).filter(
    (segment): segment is JsonObject => Boolean(segment),
  );
  const firstSegment = segments[0];
  const lastSegment = segments[segments.length - 1];
  const departure = object(firstSegment.departure);
  const arrival = object(lastSegment.arrival);
  const departureAt = stringValue(departure?.at);
  const arrivalAt = stringValue(arrival?.at);
  if (!departureAt || !arrivalAt) return undefined;

  const carrierCodes = [
    ...new Set(
      segments
        .map((segment) => {
          const operating = object(segment.operating);
          return (
            stringValue(operating?.carrierCode) ??
            stringValue(segment.carrierCode)
          );
        })
        .filter((code): code is string => Boolean(code)),
    ),
  ];
  const airline = stringValue(carriers[carrierCodes[0]]) ?? carrierCodes[0] ?? "Airline";
  const price = object(offer.price);
  const amount = numericValue(price?.grandTotal ?? price?.total);
  if (amount === undefined) return undefined;

  const travelerPricing = Array.isArray(offer.travelerPricings)
    ? object(offer.travelerPricings[0])
    : undefined;
  const fareDetails = Array.isArray(travelerPricing?.fareDetailsBySegment)
    ? object(travelerPricing.fareDetailsBySegment[0])
    : undefined;
  const cabin = stringValue(fareDetails?.cabin) ?? search.cabin.replaceAll("_", " ");
  const returnSegments = itineraries[1]?.segments;
  const returnFirst = Array.isArray(returnSegments)
    ? object(returnSegments[0])
    : undefined;
  const returnLast =
    Array.isArray(returnSegments) && returnSegments.length > 0
      ? object(returnSegments[returnSegments.length - 1])
      : undefined;
  const returnDepartureAt = stringValue(object(returnFirst?.departure)?.at);
  const returnArrivalAt = stringValue(object(returnLast?.arrival)?.at);
  const totalDuration = itineraries
    .map((itinerary) => formatDuration(itinerary.duration))
    .join(" + ");

  return {
    id: `amadeus-${stringValue(offer.id) ?? crypto.randomUUID()}`,
    airline,
    operatingAirlines: carrierCodes.map(
      (code) => stringValue(carriers[code]) ?? code,
    ),
    origin: stringValue(departure?.iataCode) ?? search.origin,
    destination:
      stringValue(object(lastSegment.arrival)?.iataCode) ?? search.destination,
    departureAt,
    arrivalAt,
    ...(returnDepartureAt ? { returnDepartureAt } : {}),
    ...(returnArrivalAt ? { returnArrivalAt } : {}),
    duration: totalDuration,
    stops: segments.length - 1,
    cabin,
    price: amount,
    currency: stringValue(price?.currency) ?? "USD",
    passengers: search.adults,
    provider: "Amadeus",
    environment,
    checkedAt,
    searchUrl: bookingSearchUrl(search),
  };
}

export async function searchAmadeusFlights(
  search: LiveFlightSearch,
): Promise<CashFlightOffer[]> {
  const environment = process.env.AMADEUS_ENV === "production" ? "production" : "test";
  const baseUrl =
    environment === "production" ? AMADEUS_PRODUCTION_URL : AMADEUS_TEST_URL;
  const token = await getAccessToken(baseUrl);
  const params = new URLSearchParams({
    originLocationCode: search.origin,
    destinationLocationCode: search.destination,
    departureDate: search.departureDate,
    adults: String(search.adults),
    travelClass: search.cabin,
    currencyCode: "USD",
    max: "50",
  });
  if (search.returnDate) params.set("returnDate", search.returnDate);

  let response: Response;
  try {
    response = await fetch(
      `${baseUrl}/v2/shopping/flight-offers?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(20_000),
        cache: "no-store",
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SearchProviderError("Amadeus", "Flight fare search timed out.");
    }
    throw new SearchProviderError("Amadeus", "Could not connect to flight search.");
  }

  const body = await readJson(response);
  if (!response.ok) throw providerError(body, response.status);

  const carriers = object(object(body.dictionaries)?.carriers) ?? {};
  const data = Array.isArray(body.data) ? body.data : [];
  const checkedAt = new Date().toISOString();
  return data
    .map((offer) => mapOffer(offer, carriers, search, environment, checkedAt))
    .filter((offer): offer is CashFlightOffer => Boolean(offer))
    .filter(
      (offer) =>
        search.maxConnections === undefined ||
        offer.stops <= search.maxConnections,
    )
    .sort((left, right) => left.price - right.price);
}
