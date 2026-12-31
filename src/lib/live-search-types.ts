export type CabinClass =
  | "ECONOMY"
  | "PREMIUM_ECONOMY"
  | "BUSINESS"
  | "FIRST";

export type LiveFlightSearch = {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  cabin: CabinClass;
  maxConnections?: number;
  chasePoints?: number;
};

export type CashFlightOffer = {
  id: string;
  airline: string;
  operatingAirlines: string[];
  origin: string;
  destination: string;
  departureAt: string;
  arrivalAt: string;
  returnDepartureAt?: string;
  returnArrivalAt?: string;
  duration: string;
  stops: number;
  cabin: string;
  price: number;
  currency: string;
  passengers: number;
  provider: "Amadeus";
  environment: "test" | "production";
  checkedAt: string;
  searchUrl: string;
};

export type AwardFlightOffer = {
  id: string;
  program: string;
  airline: string;
  origin: string;
  destination: string;
  departureDate: string;
  cabin: string;
  miles: number;
  totalMiles: number;
  passengers: number;
  availableSeats: number | null;
  taxes: number | null;
  taxesCurrency: string | null;
  direct: boolean | null;
  flightNumbers: string | null;
  lastSeen: string | null;
  provider: "Seats.aero";
  checkedAt: string;
  searchUrl: string;
};
