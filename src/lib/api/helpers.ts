import type { AxiosRequestConfig } from "axios";
import type { ApiRequestOptions, ApiResponse } from "@/types/api";
import { apiClient } from "./client";
import { getUpstreamApiBaseUrl, UPSTREAM_CONFIG_HINT } from "./config";
import { ApiError } from "./errors";

function ensureBaseUrlConfigured(): void {
  // The browser uses the same-origin proxy, which checks its own config.
  if (typeof window !== "undefined") return;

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
