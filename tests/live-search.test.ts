import test from "node:test";
import assert from "node:assert/strict";
import { searchAmadeusFlights } from "../src/lib/providers/amadeus";
import { searchSeatsAeroAwards } from "../src/lib/providers/seats-aero";
import { LiveFlightSearch } from "../src/lib/live-search-types";

const search: LiveFlightSearch = {
  origin: "PIT",
  destination: "KTM",
  departureDate: "2027-03-18",
  adults: 2,
  cabin: "ECONOMY",
  maxConnections: 1,
};

test("searches Amadeus and normalizes priced itinerary results", async () => {
  const originalFetch = globalThis.fetch;
  const originalId = process.env.AMADEUS_CLIENT_ID;
  const originalSecret = process.env.AMADEUS_CLIENT_SECRET;
  const originalEnvironment = process.env.AMADEUS_ENV;
  process.env.AMADEUS_CLIENT_ID = "test-client";
  process.env.AMADEUS_CLIENT_SECRET = "test-secret";
  process.env.AMADEUS_ENV = "test";
  let offerRequest = "";

  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.endsWith("/v1/security/oauth2/token")) {
      assert.equal(init?.method, "POST");
      return Response.json({ access_token: "test-token" });
    }
    offerRequest = url;
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer test-token");
    return Response.json({
      dictionaries: { carriers: { AC: "Air Canada" } },
      data: [
        {
          id: "offer-1",
          itineraries: [
            {
              duration: "PT20H40M",
              segments: [
                {
                  departure: { iataCode: "PIT", at: "2027-03-18T20:35:00" },
                  arrival: { iataCode: "YYZ", at: "2027-03-18T22:00:00" },
                  carrierCode: "AC",
                },
                {
                  departure: { iataCode: "YYZ", at: "2027-03-19T01:00:00" },
                  arrival: { iataCode: "KTM", at: "2027-03-19T09:15:00" },
                  carrierCode: "AC",
                },
              ],
            },
          ],
          price: { grandTotal: "1450.00", currency: "USD" },
          travelerPricings: [
            { fareDetailsBySegment: [{ cabin: "ECONOMY" }] },
          ],
        },
      ],
    });
  };

  try {
    const results = await searchAmadeusFlights(search);
    assert.match(offerRequest, /originLocationCode=PIT/);
    assert.match(offerRequest, /departureDate=2027-03-18/);
    assert.equal(results.length, 1);
    assert.equal(results[0].airline, "Air Canada");
    assert.equal(results[0].price, 1450);
    assert.equal(results[0].stops, 1);
    assert.equal(results[0].passengers, 2);
    assert.equal(results[0].environment, "test");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalId === undefined) delete process.env.AMADEUS_CLIENT_ID;
    else process.env.AMADEUS_CLIENT_ID = originalId;
    if (originalSecret === undefined) delete process.env.AMADEUS_CLIENT_SECRET;
    else process.env.AMADEUS_CLIENT_SECRET = originalSecret;
    if (originalEnvironment === undefined) delete process.env.AMADEUS_ENV;
    else process.env.AMADEUS_ENV = originalEnvironment;
  }
});

test("searches Seats.aero and keeps award miles separate from Chase points", async () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.SEATS_AERO_API_KEY;
  process.env.SEATS_AERO_API_KEY = "test-partner-key";
  let requestedUrl = "";

  globalThis.fetch = async (input, init) => {
    requestedUrl = String(input);
    assert.equal(
      new Headers(init?.headers).get("partner-authorization"),
      "Bearer test-partner-key",
    );
    return Response.json({
      data: [
        {
          ID: "award-1",
          Date: "2027-03-18",
          Route: "PIT-KTM",
          SourceName: "Air Canada Aeroplan",
          Airline: "Air Canada",
          Cabin: "Economy",
          MileageCost: 75000,
          TotalTaxes: 85,
          AvailableSeats: 2,
          Direct: false,
          UpdatedAt: "2026-12-31T12:00:00Z",
        },
        {
          ID: "award-too-few-seats",
          Date: "2027-03-18",
          SourceName: "Another Program",
          Cabin: "Economy",
          MileageCost: 50000,
          AvailableSeats: 1,
        },
      ],
    });
  };

  try {
    const results = await searchSeatsAeroAwards(search);
    assert.match(requestedUrl, /start_date=2027-03-18/);
    assert.match(requestedUrl, /origin=PIT/);
    assert.equal(results.length, 1);
    assert.equal(results[0].program, "Air Canada Aeroplan");
    assert.equal(results[0].miles, 75000);
    assert.equal(results[0].totalMiles, 150000);
    assert.equal(results[0].passengers, 2);
    assert.equal(results[0].taxes, 85);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) delete process.env.SEATS_AERO_API_KEY;
    else process.env.SEATS_AERO_API_KEY = originalApiKey;
  }
});
