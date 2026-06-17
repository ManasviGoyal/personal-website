import { NextResponse } from "next/server";
import { getTravelLog } from "@/lib/travelStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const log = await getTravelLog();
  return NextResponse.json(log, { status: 200 });
}

