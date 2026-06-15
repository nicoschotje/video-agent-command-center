import { NextResponse } from "next/server";
import { createBriefRequestSchema } from "@/lib/api/schemas";
import { apiError } from "@/lib/api/responses";
import { createBriefPromptRecord } from "@/lib/storage/video-store";

export async function POST(request: Request) {
  try {
    const payload = createBriefRequestSchema.parse(await request.json());
    const result = await createBriefPromptRecord(payload);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
