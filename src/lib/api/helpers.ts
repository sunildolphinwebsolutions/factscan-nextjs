import type { AxiosRequestConfig } from "axios";
import type { ApiRequestOptions, ApiResponse } from "@/types/api";
import { apiClient } from "./client";
import {
  getPublicApiBaseUrl,
  getUpstreamApiBaseUrl,
  shouldUseSameOriginProxy,
  UPSTREAM_CONFIG_HINT,
} from "./config";
import { ApiError } from "./errors";

function ensureBaseUrlConfigured(): void {
  if (typeof window !== "undefined") {
    if (!shouldUseSameOriginProxy() && !getPublicApiBaseUrl()) {
      throw new ApiError(
        "API base URL is not configured. NEXT_PUBLIC_USE_DIRECT_API=true needs NEXT_PUBLIC_API_BASE_URL in .env (or set NEXT_PUBLIC_USE_DIRECT_API=false to use /api/proxy)."
      );
    }
    return;
  }

  if (!getUpstreamApiBaseUrl()) {
    throw new ApiError(
      `API base URL is not configured or invalid. ${UPSTREAM_CONFIG_HINT}`
    );
  }
}

function toAxiosConfig<T>(
  options?: ApiRequestOptions<T>
): AxiosRequestConfig {
  return {
    baseURL: options?.baseURL,
    params: options?.params,
    headers: options?.headers,
    signal: options?.signal,
    timeout: options?.timeout,
  };
}

export function unwrapApiResponse<T>(
  payload: ApiResponse<T | unknown> | null | undefined,
  statusCode: number,
  options?: Pick<ApiRequestOptions<T>, "fallbackMessage" | "validate">
): T {
  const fallbackMessage =
    options?.fallbackMessage ?? "Failed to load data from the server.";

  if (!payload || payload.status !== true) {
    throw new ApiError(payload?.message || fallbackMessage, { statusCode });
  }

  if (options?.validate && !options.validate(payload.data)) {
    throw new ApiError(payload.message || fallbackMessage, { statusCode });
  }

  return payload.data as T;
}

export async function apiGet<T>(
  url: string,
  options?: ApiRequestOptions<T>
): Promise<T> {
  ensureBaseUrlConfigured();
  const response = await apiClient.get<ApiResponse<T | unknown>>(
    url,
    toAxiosConfig(options)
  );
  return unwrapApiResponse(response.data, response.status, options);
}

export async function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  options?: ApiRequestOptions<T>
): Promise<T> {
  ensureBaseUrlConfigured();
  const response = await apiClient.post<ApiResponse<T | unknown>>(
    url,
    body,
    toAxiosConfig(options)
  );
  return unwrapApiResponse(response.data, response.status, options);
}

export async function apiPut<T, B = unknown>(
  url: string,
  body?: B,
  options?: ApiRequestOptions<T>
): Promise<T> {
  ensureBaseUrlConfigured();
  const response = await apiClient.put<ApiResponse<T | unknown>>(
    url,
    body,
    toAxiosConfig(options)
  );
  return unwrapApiResponse(response.data, response.status, options);
}

export async function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  options?: ApiRequestOptions<T>
): Promise<T> {
  ensureBaseUrlConfigured();
  const response = await apiClient.patch<ApiResponse<T | unknown>>(
    url,
    body,
    toAxiosConfig(options)
  );
  return unwrapApiResponse(response.data, response.status, options);
}

export async function apiDelete<T>(
  url: string,
  options?: ApiRequestOptions<T>
): Promise<T> {
  ensureBaseUrlConfigured();
  const response = await apiClient.delete<ApiResponse<T | unknown>>(
    url,
    toAxiosConfig(options)
  );
  return unwrapApiResponse(response.data, response.status, options);
}
