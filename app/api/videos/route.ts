import { NextResponse } from "next/server";
import { listVideosQuerySchema } from "@/lib/api/schemas";
import { listVideoRecords } from "@/lib/storage/video-store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const filters = listVideosQuerySchema.parse({
    status: url.searchParams.get("status") ?? undefined,
    provider: url.searchParams.get("provider") ?? undefined
  });

  return NextResponse.json({
    videos: listVideoRecords(filters)
  });
}
