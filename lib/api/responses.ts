import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiError(error: unknown, status = 400) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request payload.",
          issues: error.issues
        }
      },
      { status: 422 }
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: {
          code: "REQUEST_FAILED",
          message: error.message
        }
      },
      { status }
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "REQUEST_FAILED",
        message: "Request failed."
      }
    },
    { status }
  );
}
