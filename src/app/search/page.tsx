"use client";

import { FormEvent, useState } from "react";
import { CalendarDays, ExternalLink, Hotel, Plane, Search, Users } from "lucide-react";
import type { AwardFlightOffer, CashFlightOffer } from "@/lib/live-search-types";
import { AirportAutocomplete } from "@/components/airport-autocomplete";
import type { AirportSuggestion } from "@/lib/airport-types";

const defaultOrigin: AirportSuggestion = {
  id: 3570,
  iata: "PIT",
  city: "Pittsburgh",
  name: "Pittsburgh International Airport",
  country: "United States",
};

const defaultDestination: AirportSuggestion = {
  id: 3125,
  iata: "KTM",
  city: "Kathmandu",
  name: "Tribhuvan International Airport",
  country: "Nepal",
};

type SearchResponse = {
  error?: string;
  details?: { fieldErrors?: Record<string, string[]> };
  setup?: string;
  warnings?: string[];
  cashOffers?: CashFlightOffer[];
  awardOffers?: AwardFlightOffer[];
};

function localDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
}

function money(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function CashOfferCard({ offer }: { offer: CashFlightOffer }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{offer.airline}</h3>
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${offer.environment === "production" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
              {offer.environment === "production" ? "Live fare quote" : "Amadeus test data"}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div><div className="text-xl font-bold">{offer.origin}</div><div className="text-xs text-slate-500">{localDate(offer.departureAt)}</div></div>
            <div className="min-w-12 flex-1 border-t border-dashed border-slate-300 text-center text-xs text-slate-500">{offer.stops === 0 ? "Nonstop" : `${offer.stops} stop${offer.stops > 1 ? "s" : ""}`}</div>
            <div><div className="text-xl font-bold">{offer.destination}</div><div className="text-xs text-slate-500">{localDate(offer.arrivalAt)}</div></div>
          </div>
          {offer.returnDepartureAt ? <p className="mt-2 text-xs text-slate-500">Return: {localDate(offer.returnDepartureAt)} → {localDate(offer.returnArrivalAt ?? "")}</p> : null}
          <p className="mt-2 text-xs text-slate-500">{offer.duration} · {offer.cabin} · {offer.operatingAirlines.join(", ")}</p>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div><div className="text-xs text-slate-500">Fare quote</div><div className="text-2xl font-bold">{money(offer.price, offer.currency)}</div><div className="text-xs text-slate-500">total for {offer.passengers} traveler{offer.passengers === 1 ? "" : "s"}</div></div>
          <a href={offer.searchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#102a43] px-4 py-3 text-sm font-bold text-white">View options <ExternalLink size={15} /></a>
        </div>
      </div>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Fare data from {offer.provider}{offer.environment === "test" ? " sandbox" : ""} · checked {new Date(offer.checkedAt).toLocaleString()}. Prices can change; confirm on the airline or travel site. PointPilot does not book tickets.
      </p>
    </article>
  );
}

function AwardOfferCard({ offer }: { offer: AwardFlightOffer }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{offer.program}</h3>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">Award listing · recheck with program</span>
          </div>
          <p className="mt-2 text-sm text-slate-600">{offer.airline} · {offer.origin} → {offer.destination} · {offer.departureDate}</p>
          <p className="mt-1 text-xs text-slate-500">{offer.cabin}{offer.direct === null ? "" : offer.direct ? " · nonstop" : " · connection"}{offer.flightNumbers ? ` · ${offer.flightNumbers}` : ""}</p>
          {offer.lastSeen ? <p className="mt-2 text-xs text-slate-500">Provider last seen: {offer.lastSeen}</p> : null}
          <p className="mt-1 text-xs text-slate-500">Queried Seats.aero: {new Date(offer.checkedAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center justify-between gap-5 border-t border-slate-100 pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <div><div className="text-xs text-slate-500">Miles per passenger</div><div className="text-2xl font-bold text-[#2563eb]">{offer.miles.toLocaleString()}</div><div className="text-xs text-slate-500">Total: {offer.totalMiles.toLocaleString()} for {offer.passengers}</div>{offer.taxes !== null ? <div className="text-xs text-slate-500">Taxes/fees: {offer.taxesCurrency ?? ""} {offer.taxes.toFixed(2)}</div> : null}{offer.availableSeats !== null ? <div className="text-xs text-slate-500">{offer.availableSeats} seats reported</div> : null}</div>
          <a href={offer.searchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#102a43] px-4 py-3 text-sm font-bold text-white">Check award <ExternalLink size={15} /></a>
        </div>
      </div>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
        Award inventory may be cached or change before booking. Miles shown are in the listed loyalty program; Chase-equivalent points are not estimated unless that program&apos;s transfer ratio is configured.
      </p>
    </article>
  );
}

export default function SearchPage() {
  const [tab, setTab] = useState<"flights" | "hotels">("flights");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [requestError, setRequestError] = useState("");
  const [origin, setOrigin] = useState<AirportSuggestion | null>(defaultOrigin);
  const [destination, setDestination] =
    useState<AirportSuggestion | null>(defaultDestination);

  async function submitFlightSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!origin || !destination) {
      setRequestError("Choose both departure and destination airports from the suggestions.");
      setResponse(null);
      return;
    }
    setLoading(true);
    setResponse(null);
    setRequestError("");
    const form = new FormData(event.currentTarget);
    const returnDate = String(form.get("returnDate") ?? "");
    const payload = {
      origin: origin.iata,
      destination: destination.iata,
      departureDate: String(form.get("departureDate") ?? ""),
      ...(returnDate ? { returnDate } : {}),
      adults: Number(form.get("adults")),
      cabin: String(form.get("cabin") ?? "ECONOMY"),
      maxConnections: Number(form.get("maxConnections")),
    };

    try {
      const result = await fetch("/api/search/flights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await result.json()) as SearchResponse;
      if (!result.ok) {
        setResponse(data);
        setRequestError(data.error ?? "Flight search could not be completed.");
      } else {
        setResponse(data);
      }
    } catch {
      setRequestError("Could not reach PointPilot. Check that the application server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-[#2563eb]">LIVE PROVIDER SEARCH</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Search flights & hotels</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-500">Compare fare offers from Amadeus with award listings from Seats.aero. Find an airport by city, airport name, or IATA code. Award searches currently cover the outbound date; results link to external booking sites.</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex border-b border-slate-200">
          <button type="button" onClick={() => setTab("flights")} className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold ${tab === "flights" ? "border-[#2563eb] text-[#2563eb]" : "border-transparent text-slate-500"}`}><Plane size={16} /> Flights</button>
          <button type="button" onClick={() => { setTab("hotels"); setResponse(null); }} className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold ${tab === "hotels" ? "border-[#2563eb] text-[#2563eb]" : "border-transparent text-slate-500"}`}><Hotel size={16} /> Hotels</button>
        </div>

        {tab === "flights" ? (
          <form autoComplete="off" onSubmit={submitFlightSearch}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
              <AirportAutocomplete label="From" value={origin} onChange={setOrigin} placeholder="City, airport, or code" />
              <AirportAutocomplete label="To" value={destination} onChange={setDestination} placeholder="City, airport, or code" />
              <label className="text-xs font-bold text-slate-500">Departure
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3"><CalendarDays size={16} className="text-slate-400" /><input required type="date" name="departureDate" className="w-full outline-none" defaultValue="2027-03-18" /></div>
              </label>
              <label className="text-xs font-bold text-slate-500">Return (optional)
                <input type="date" name="returnDate" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 outline-none" />
              </label>
              <label className="text-xs font-bold text-slate-500">Adults
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3"><Users size={16} className="text-slate-400" /><select name="adults" defaultValue="2" className="w-full outline-none">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((count) => <option key={count} value={count}>{count}</option>)}</select></div>
              </label>
              <label className="text-xs font-bold text-slate-500">Cabin class
                <select name="cabin" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"><option value="ECONOMY">Economy</option><option value="PREMIUM_ECONOMY">Premium Economy</option><option value="BUSINESS">Business</option><option value="FIRST">First</option></select>
              </label>
            </div>
            <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <label className="text-xs font-bold text-slate-500">Maximum connections
                <select name="maxConnections" className="ml-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800"><option value="5">Any</option><option value="0">Nonstop</option><option value="1">1 stop</option><option value="2">2 stops</option></select>
              </label>
              <button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-5 py-3 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"><Search size={16} /> {loading ? "Searching providers…" : "Search live deals"}</button>
            </div>
          </form>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Live hotel search is not connected yet. PointPilot does not return demo hotel results as live inventory.
          </div>
        )}
      </section>

      {tab === "flights" && requestError ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p className="font-bold">{requestError}</p>
          {response?.setup ? <p className="mt-2">{response.setup}</p> : null}
          {response?.details?.fieldErrors ? <ul className="mt-2 list-inside list-disc">{Object.entries(response.details.fieldErrors).flatMap(([field, errors]) => errors.map((error) => <li key={`${field}-${error}`}>{field}: {error}</li>))}</ul> : null}
        </div>
      ) : null}

      {tab === "flights" && response && !requestError ? (
        <section className="space-y-6">
          {response.warnings?.length ? <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-bold">Some search sources did not return results</p><ul className="mt-1 list-inside list-disc">{response.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div> : null}
          <div>
            <div className="mb-3 flex items-end justify-between"><div><h2 className="text-xl font-bold">Cash fare offers</h2><p className="mt-1 text-sm text-slate-500">Priced itineraries; prices may change before booking.</p></div><span className="text-sm text-slate-500">{response.cashOffers?.length ?? 0} found</span></div>
            {response.cashOffers?.length ? <div className="space-y-3">{response.cashOffers.map((offer) => <CashOfferCard key={offer.id} offer={offer} />)}</div> : <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">No cash offers returned for these search criteria.</p>}
          </div>
          <div>
            <div className="mb-3 flex items-end justify-between"><div><h2 className="text-xl font-bold">Award listings</h2><p className="mt-1 text-sm text-slate-500">Miles shown are from each listed loyalty program. Recheck availability before transferring.</p></div><span className="text-sm text-slate-500">{response.awardOffers?.length ?? 0} found</span></div>
            {response.awardOffers?.length ? <div className="space-y-3">{response.awardOffers.map((offer) => <AwardOfferCard key={offer.id} offer={offer} />)}</div> : <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">No award listings returned for this route and date.</p>}
          </div>
        </section>
      ) : null}
    </div>
  );
}
