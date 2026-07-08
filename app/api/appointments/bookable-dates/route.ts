import { NextResponse } from "next/server";
import { getClosureConfig } from "@/lib/clinic/closures";
import { generateBookableDateRange } from "@/lib/time/slots";

export async function GET() {
  const closures = await getClosureConfig();
  const dates = generateBookableDateRange(closures);
  return NextResponse.json({ dates });
}
