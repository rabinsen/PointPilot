import { NextResponse } from "next/server";
import { z } from "zod";
import { searchAirports } from "@/lib/airport-search";

const querySchema = z.string().trim().min(2).max(60);

export function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const parsed = querySchema.safeParse(query);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter at least 2 characters to search airports." },
      { status: 400 },
    );
  }

  return NextResponse.json(searchAirports(parsed.data), {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
