import axios from "axios";
import {
  API_PROXY_PREFIX,
  DEFAULT_API_TIMEOUT_MS,
  getPublicApiBaseUrl,
  getUpstreamApiBaseUrl,
  isNgrokUrl,
  shouldUseSameOriginProxy,
} from "./config";
import { normalizeApiError } from "./errors";

function resolveRequestBaseUrl(): string {
  if (typeof window !== "undefined") {
    return shouldUseSameOriginProxy()
      ? API_PROXY_PREFIX
      : getPublicApiBaseUrl();
  }
  return getUpstreamApiBaseUrl();
}

export const apiClient = axios.create({
  timeout: DEFAULT_API_TIMEOUT_MS,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (config.baseURL === undefined) {
    config.baseURL = resolveRequestBaseUrl();
  }

  // Only send the ngrok warning-bypass header when actually talking to an ngrok URL.
  if (isNgrokUrl(config.baseURL)) {
    config.headers.set("ngrok-skip-browser-warning", "true");
  }

  const method = config.method?.toLowerCase();
  const isFormData =
    typeof FormData !== "undefined" && config.data instanceof FormData;

  if (
    method &&
    method !== "get" &&
    method !== "head" &&
    !isFormData &&
    !config.headers.has("Content-Type")
  ) {
    config.headers.set("Content-Type", "application/json");
  }

  // Auth: the browser never holds the token. `/api/proxy` adds the
  // `Authorization: Bearer` header on the server (httpOnly cookie / dev env),
  // so authenticated endpoints must be called through the proxy.

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error))
);
