import { API_ENDPOINTS, apiGet, apiPost } from "@/lib/api";

export interface HealthResponse {
  status: string;
  mode?: string;
  database: string;
  error?: string;
}

export interface BackendItem {
  id: number;
  name: string;
  createdAt: string;
}

export interface CreateBackendItemPayload {
  name: string;
}

export function getBackendHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiGet<HealthResponse>(API_ENDPOINTS.backend.health, { signal });
}

export function getBackendItems(signal?: AbortSignal): Promise<BackendItem[]> {
  return apiGet<BackendItem[]>(API_ENDPOINTS.backend.items, { signal });
}

export function createBackendItem(
  payload: CreateBackendItemPayload
): Promise<BackendItem> {
  return apiPost<BackendItem, CreateBackendItemPayload>(
    API_ENDPOINTS.backend.items,
    payload
  );
}

