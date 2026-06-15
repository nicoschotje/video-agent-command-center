import { NextResponse } from "next/server";
import { getVideoRecord } from "@/lib/storage/video-store";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const video = getVideoRecord(id);

  if (!video) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "Video not found." } }, { status: 404 });
  }

  return NextResponse.json({ video });
}
