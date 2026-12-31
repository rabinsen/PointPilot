import { FlightDeal, HotelDeal } from "./types";

export interface FlightSearchProvider {
  search(query: unknown): Promise<FlightDeal[]>;
}

export interface AwardAvailabilityProvider {
  check(dealId: string): Promise<"verified" | "estimated" | "unavailable">;
}

export interface HotelSearchProvider {
  search(query: unknown): Promise<HotelDeal[]>;
}

export interface HotelAwardProvider {
  search(query: unknown): Promise<HotelDeal[]>;
}

export interface LoyaltyProgramProvider {
  getPartner(partnerId: string): Promise<unknown>;
}

export interface PointsTransferProvider {
  getEquivalentPoints(partnerPoints: number, partnerId: string): Promise<number>;
}
