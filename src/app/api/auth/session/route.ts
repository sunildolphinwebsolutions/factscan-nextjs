import { NextRequest, NextResponse } from "next/server";
import { getRequestAuthToken } from "@/lib/auth/server";

/**
 * Tells the browser whether the user is authenticated, without exposing the
 * token itself (it lives in an httpOnly cookie, or in the temporary dev env).
 */
export function GET(request: NextRequest) {
  return NextResponse.json(
    {
      status: true,
      message: "Session fetched successfully",
      data: { isAuthenticated: getRequestAuthToken(request) !== null },
    },
    { headers: { "cache-control": "no-store" } }
  );
}
