import axios, { AxiosError } from "axios";

export class ApiError extends Error {
  readonly statusCode: number | null;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;
  readonly isCanceled: boolean;
  /** The backend envelope's `data` field on error responses (e.g. `{ forceLogout: true }`). */
  readonly responseData: unknown;
  readonly originalError: unknown;

  constructor(
    message: string,
    options?: {
      statusCode?: number | null;
      isNetworkError?: boolean;
      isTimeout?: boolean;
      isCanceled?: boolean;
      responseData?: unknown;
      originalError?: unknown;
    }
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = options?.statusCode ?? null;
    this.isNetworkError = options?.isNetworkError ?? false;
    this.isTimeout = options?.isTimeout ?? false;
    this.isCanceled = options?.isCanceled ?? false;
    this.responseData = options?.responseData ?? null;
    this.originalError = options?.originalError;
  }
}

function extractBackendMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const candidate = (data as { message?: unknown }).message;
  return typeof candidate === "string" && candidate.trim().length > 0
    ? candidate.trim()
    : null;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isCancel(error)) {
    return new ApiError("Request was canceled.", {
      isCanceled: true,
      originalError: error,
    });
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    const isTimeout =
      axiosError.code === "ECONNABORTED" ||
      axiosError.code === "ETIMEDOUT" ||
      axiosError.message.toLowerCase().includes("timeout");

    if (isTimeout) {
      return new ApiError(
        "The request timed out. Please check your connection and try again.",
        {
          isTimeout: true,
          originalError: error,
        }
      );
    }

    if (!axiosError.response) {
      return new ApiError(
        "Unable to reach the server. Please check your internet connection and try again.",
        {
          isNetworkError: true,
          originalError: error,
        }
      );
    }

    const statusCode = axiosError.response.status;
    const backendMessage = extractBackendMessage(axiosError.response.data);
    const fallbackMessage =
      statusCode >= 500
        ? "Something went wrong on our servers. Please try again shortly."
        : "We could not load this information right now. Please try again.";

    const responseBody = axiosError.response.data;
    return new ApiError(backendMessage ?? fallbackMessage, {
      statusCode,
      responseData:
        responseBody && typeof responseBody === "object"
          ? (responseBody as { data?: unknown }).data
          : null,
      originalError: error,
    });
  }

  if (error instanceof Error) {
    return new ApiError(error.message || "An unexpected error occurred.", {
      originalError: error,
    });
  }

  return new ApiError("An unexpected error occurred.", {
    originalError: error,
  });
}

/** True when the backend asks the client to drop the session (`data.forceLogout`). */
export function isForceLogoutError(error: ApiError): boolean {
  const data = error.responseData;
  return (
    error.statusCode === 401 ||
    (Boolean(data) &&
      typeof data === "object" &&
      (data as { forceLogout?: unknown }).forceLogout === true)
  );
}
