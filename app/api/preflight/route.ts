import { NextResponse } from "next/server";
import { checkEnvironment } from "@/lib/preflight/checkEnvironment";

export async function GET() {
  return NextResponse.json(checkEnvironment());
}
