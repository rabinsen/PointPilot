import { NextResponse } from "next/server";
import { flightDeals, hotelDeals } from "@/lib/demo-data";

export async function GET() {
  return NextResponse.json({
    flights: [...flightDeals].sort((a, b) => b.cpp - a.cpp),
    hotels: [...hotelDeals].sort((a, b) => b.cpp - a.cpp),
  });
}
