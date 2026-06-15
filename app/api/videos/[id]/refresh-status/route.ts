import { NextResponse } from "next/server";
import { apiError } from "@/lib/api/responses";
import { getVideoProvider } from "@/lib/providers/video";
import { VideoProviderError } from "@/lib/providers/video/types";
import { getVideoRecord, updateVideoRecord } from "@/lib/storage/video-store";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const video = getVideoRecord(id);

    if (!video) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Video not found." } }, { status: 404 });
    }

    if (!video.providerJobId) {
      return NextResponse.json({ video });
    }

    const provider = getVideoProvider(video.provider);
    const status = await provider.getVideoJobStatus(video.providerJobId);
    const updated = updateVideoRecord(video.id, {
      status: status.status,
      outputUrl: status.outputUrl ?? video.outputUrl,
      thumbnailUrl: status.thumbnailUrl ?? video.thumbnailUrl,
      errorMessage: status.errorMessage ?? video.errorMessage
    });

    return NextResponse.json({ video: updated, providerStatus: status });
  } catch (error) {
    if (error instanceof VideoProviderError) {
      return apiError(error, 403);
    }

    return apiError(error);
  }
}
