import "server-only";

import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types/api";
import { ApiError } from "./errors";

/**
 * Builders for the global response envelope `{ status, message, data }`, used
 * by every Route Handler on this site so the browser always gets one shape
 * (the same one the backend uses, unwrapped by `apiGet` / `apiPost`).
 * Server only: not exported from `@/lib/api` to keep it out of client bundles.
 */

const NO_STORE = "no-store";

function withNoStore(init?: ResponseInit): ResponseInit {
  const headers = new Headers(init?.headers);
  if (!headers.has("cache-control")) {
    headers.set("cache-control", NO_STORE);
  }
  return { ...init, headers };
}

export function apiSuccess<T>(
  data: T,
  message = "",
  init?: ResponseInit
): NextResponse<ApiResponse<T>> {
  return NextResponse.json<ApiResponse<T>>(
    { status: true, message, data },
    withNoStore({ status: 200, ...init })
  );
}

export function apiFailure<T = null>(
  message: string,
  status: number,
  data: T = null as T,
  init?: ResponseInit
): NextResponse<ApiResponse<T>> {
  return NextResponse.json<ApiResponse<T>>(
    { status: false, message, data },
    withNoStore({ ...init, status })
  );
}

/**
 * Passes a failed backend call on to the browser in the envelope, keeping the
 * backend's status code, message and `data` (e.g. `{ forceLogout: true }`).
 */
export function apiFailureFromError(
  error: ApiError,
  init?: ResponseInit
): NextResponse<ApiResponse<unknown>> {
  const status =
    error.statusCode ?? (error.isTimeout ? 504 : error.isNetworkError ? 502 : 500);
  return apiFailure(error.message, status, error.responseData ?? null, init);
}
