export interface ApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export interface ApiRequestOptions<T = unknown> {
  /** Override the base URL (e.g. `""` for this site's own `/api/*` route handlers). */
  baseURL?: string;
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeout?: number;
  fallbackMessage?: string;
  /** Optional runtime guard for `response.data.data` after `status === true`. */
  validate?: (data: unknown) => data is T;
}
