import { NextResponse } from "next/server";
import { z } from "zod";
import { searchAmadeusFlights } from "@/lib/providers/amadeus";
import { SearchProviderError } from "@/lib/providers/errors";
import { searchSeatsAeroAwards } from "@/lib/providers/seats-aero";
import { LiveFlightSearch } from "@/lib/live-search-types";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date in YYYY-MM-DD format.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Enter a valid date.");

const searchSchema = z
  .object({
    origin: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Enter a 3-letter IATA airport code."),
    destination: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Enter a 3-letter IATA airport code."),
    departureDate: dateSchema,
    returnDate: dateSchema.optional(),
    adults: z.number().int().min(1).max(9),
    cabin: z.enum(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST"]),
    maxConnections: z.number().int().min(0).max(5).optional(),
  })
  .superRefine((value, context) => {
    if (value.origin === value.destination) {
      context.addIssue({
        code: "custom",
        message: "Origin and destination must be different.",
        path: ["destination"],
      });
    }
    if (value.returnDate && value.returnDate < value.departureDate) {
      context.addIssue({
        code: "custom",
        message: "Return date must be on or after departure.",
        path: ["returnDate"],
      });
    }
  });

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid flight search.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const search: LiveFlightSearch = parsed.data;
  const amadeusConfigured = Boolean(
    process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET,
  );
  const seatsConfigured = Boolean(process.env.SEATS_AERO_API_KEY);
  if (!amadeusConfigured && !seatsConfigured) {
    return NextResponse.json(
      {
        error: "Live search providers are not configured.",
        missingProviders: ["Amadeus", "Seats.aero"],
        setup: "Add Amadeus credentials and/or a Seats.aero partner API key to pointpilot/.env.local, then restart the server.",
      },
      { status: 503 },
    );
  }

  const cashSearch = amadeusConfigured
    ? searchAmadeusFlights(search)
    : Promise.resolve([]);
  const awardSearch = seatsConfigured
    ? searchSeatsAeroAwards(search)
    : Promise.resolve([]);
  const [cashResult, awardResult] = await Promise.allSettled([
    cashSearch,
    awardSearch,
  ]);

  const warnings: string[] = [];
  const cashOffers =
    cashResult.status === "fulfilled" ? cashResult.value : [];
  const awardOffers =
    awardResult.status === "fulfilled" ? awardResult.value : [];

  if (cashResult.status === "rejected") {
    warnings.push(
      cashResult.reason instanceof SearchProviderError
        ? cashResult.reason.message
        : "Cash flight search failed.",
    );
  } else if (!amadeusConfigured) {
    warnings.push("Cash fare search is not configured.");
  }
  if (awardResult.status === "rejected") {
    warnings.push(
      awardResult.reason instanceof SearchProviderError
        ? awardResult.reason.message
        : "Award search failed.",
    );
  } else if (!seatsConfigured) {
    warnings.push("Award search is not configured.");
  }

  if (
    cashResult.status === "rejected" &&
    awardResult.status === "rejected"
  ) {
    return NextResponse.json(
      { error: "All configured live search providers failed.", warnings },
      { status: 502 },
    );
  }

  return NextResponse.json({
    source: "live-providers",
    checkedAt: new Date().toISOString(),
    warnings,
    cashOffers,
    awardOffers,
  });
}
