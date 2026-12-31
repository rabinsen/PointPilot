import { NextResponse } from "next/server";
import { z } from "zod";
import { DemoHotelProvider } from "@/lib/demo-provider";

const searchSchema = z.object({
  destination: z.string().min(2).max(80),
  adults: z.number().int().min(1).max(9),
  rooms: z.number().int().min(1).max(8),
});

export async function POST(request: Request) {
  const parsed = searchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid hotel search", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const deals = await new DemoHotelProvider().search(parsed.data);
  return NextResponse.json({
    source: "demo",
    notice: "Estimated demo deals only. Availability is not verified.",
    deals,
  });
}
