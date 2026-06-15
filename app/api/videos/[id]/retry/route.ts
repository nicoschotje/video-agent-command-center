import { NextResponse } from "next/server";
import { retryVideoRequestSchema } from "@/lib/api/schemas";
import { apiError } from "@/lib/api/responses";
import { getVideoRecord, updateVideoRecord } from "@/lib/storage/video-store";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const payload = retryVideoRequestSchema.parse(await request.json());
    const video = getVideoRecord(id);

    if (!video) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Video not found." } }, { status: 404 });
    }

    if (!payload.approved) {
      return NextResponse.json(
        {
          error: {
            code: "APPROVAL_REQUIRED",
            message: "Retry cannot bypass prompt approval."
          }
        },
        { status: 403 }
      );
    }

    const updated = updateVideoRecord(video.id, {
      status: "awaiting_approval",
      errorMessage: null,
      metadata: {
        ...video.metadata,
        retryMode: payload.mode,
        retryRequestedAt: new Date().toISOString()
      }
    });

    return NextResponse.json({ video: updated });
  } catch (error) {
    return apiError(error);
  }
}
