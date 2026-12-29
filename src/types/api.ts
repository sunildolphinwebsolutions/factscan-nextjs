export interface ApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

export interface ApiRequestOptions<T = unknown> {
  /** Override the base URL (e.g. `""` for this site's own `/api/*` route handlers). */
  baseURL?: string;
  /** Query string values. Arrays are sent as `key[]=a&key[]=b`; undefined / null are skipped. */
  params?: Record<
    string,
    | string
    | number
    | boolean
    | ReadonlyArray<string | number>
    | undefined
    | null
  >;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeout?: number;
  fallbackMessage?: string;
  /** Optional runtime guard for `response.data.data` after `status === true`. */
  validate?: (data: unknown) => data is T;
}
