import test from "node:test";
import assert from "node:assert/strict";
import { searchAirports } from "../src/lib/airport-search";
import { findExactAirportMatch } from "../src/lib/airport-matching";

test("airport autocomplete matches city names and returns IATA codes", () => {
  const pittsburgh = searchAirports("pittsburgh");
  const kathmandu = searchAirports("KTM");
  const partialNew = searchAirports("new");
  const newYork = searchAirports("New York");
  const newYorkCodes = newYork.map((airport) => airport.iata).sort();

  assert.ok(pittsburgh.some((airport) => airport.iata === "PIT"));
  assert.ok(pittsburgh.every((airport) => airport.city === "Pittsburgh"));
  assert.equal(kathmandu[0]?.iata, "KTM");
  assert.equal(kathmandu[0]?.city, "Kathmandu");
  assert.equal(findExactAirportMatch("Kathmandu", kathmandu)?.iata, "KTM");
  assert.equal(findExactAirportMatch("Pittsburgh", pittsburgh)?.iata, "PIT");
  assert.notEqual(partialNew[0]?.iata, "NEW");
  assert.equal(findExactAirportMatch("new", partialNew), null);
  assert.deepEqual(newYorkCodes, ["EWR", "JFK", "LGA"]);
  assert.equal(
    findExactAirportMatch("Pittsburgh International Airport", pittsburgh)?.iata,
    "PIT",
  );
  assert.equal(
    findExactAirportMatch("New York", searchAirports("New York")),
    null,
  );
});

test("airport autocomplete requires two characters and limits suggestions", () => {
  assert.deepEqual(searchAirports("p"), []);
  assert.ok(searchAirports("new").length <= 8);
});
