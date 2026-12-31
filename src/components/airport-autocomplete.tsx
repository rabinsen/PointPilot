"use client";

import { KeyboardEvent, useEffect, useId, useState } from "react";
import { MapPin, Search } from "lucide-react";
import type { AirportSuggestion } from "@/lib/airport-types";
import { findExactAirportMatch } from "@/lib/airport-matching";

type AirportAutocompleteProps = {
  label: string;
  value: AirportSuggestion | null;
  onChange: (airport: AirportSuggestion | null) => void;
  placeholder: string;
};

function isAirportSuggestions(value: unknown): value is AirportSuggestion[] {
  return (
    Array.isArray(value) &&
    value.every(
      (airport) =>
        airport !== null &&
        typeof airport === "object" &&
        typeof airport.id === "number" &&
        typeof airport.iata === "string" &&
        typeof airport.city === "string" &&
        typeof airport.name === "string" &&
        typeof airport.country === "string" &&
        (airport.metroArea === undefined || typeof airport.metroArea === "string"),
    )
  );
}

function displayName(airport: AirportSuggestion): string {
  return `${airport.city} (${airport.iata})`;
}

export function AirportAutocomplete({
  label,
  value,
  onChange,
  placeholder,
}: AirportAutocompleteProps) {
  const id = useId();
  const listId = `${id}-options`;
  const [query, setQuery] = useState(value ? displayName(value) : "");
  const [options, setOptions] = useState<AirportSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const term = query.trim();
    if (value || term.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLookupError("");
      setHasSearched(false);
      try {
        const response = await fetch(
          `/api/airports?q=${encodeURIComponent(term)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Airport lookup returned HTTP ${response.status}.`);
        }
        const results: unknown = await response.json();
        if (!isAirportSuggestions(results)) {
          throw new Error("Airport lookup returned an invalid response.");
        }
        const exactMatch = findExactAirportMatch(term, results);
        if (exactMatch) {
          setQuery(displayName(exactMatch));
          setOptions([]);
          setOpen(false);
          setHasSearched(false);
          onChange(exactMatch);
          return;
        }
        setOptions(results);
        setHasSearched(true);
        setOpen(true);
        setActiveIndex(-1);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setLookupError("Airport suggestions could not be loaded. Try again.");
        setOpen(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, value, onChange]);

  function choose(airport: AirportSuggestion) {
    setQuery(displayName(airport));
    setOptions([]);
    setOpen(false);
    setLoading(false);
    setLookupError("");
    setHasSearched(false);
    onChange(airport);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && options.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % options.length);
    } else if (event.key === "ArrowUp" && options.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index <= 0 ? options.length - 1 : index - 1));
    } else if (event.key === "Enter" && open && options.length > 0) {
      event.preventDefault();
      choose(options[activeIndex >= 0 ? activeIndex : 0]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="text-xs font-bold text-slate-500">
        {label}
      </label>
      <div className={`mt-2 flex items-center gap-2 rounded-xl border px-3 py-3 ${open ? "border-blue-400 ring-2 ring-blue-100" : "border-slate-200"}`}>
        <MapPin size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
        <input
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          autoComplete="off"
          className="w-full min-w-0 outline-none"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOptions([]);
            setLoading(false);
            setLookupError("");
            setHasSearched(false);
            setActiveIndex(-1);
            setOpen(event.target.value.trim().length >= 2);
            if (value) onChange(null);
          }}
          onFocus={() => {
            if (query.trim().length >= 2 && !value) setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={handleKeyDown}
        />
        <Search size={15} className="shrink-0 text-slate-300" aria-hidden="true" />
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {loading ? (
            <p role="status" className="px-4 py-3 text-sm text-slate-500">Searching airports…</p>
          ) : lookupError ? (
            <p role="alert" className="px-4 py-3 text-sm text-rose-700">{lookupError}</p>
          ) : options.length ? (
            <ul id={listId} role="listbox" aria-label={`${label} airport options`} className="max-h-72 overflow-y-auto py-1">
              {options.map((airport, index) => (
                <li key={airport.id}>
                  <button
                    id={`${listId}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === index}
                    className={`flex w-full items-start justify-between gap-4 px-4 py-3 text-left hover:bg-blue-50 ${activeIndex === index ? "bg-blue-50" : ""}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(airport)}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-900">{airport.city}, {airport.country}{airport.metroArea ? ` · ${airport.metroArea} metro` : ""}</span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">{airport.name}</span>
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">{airport.iata}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : hasSearched ? (
            <p className="px-4 py-3 text-sm text-slate-500">No matching airports found.</p>
          ) : (
            <p className="px-4 py-3 text-sm text-slate-500">Type at least 2 characters.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
