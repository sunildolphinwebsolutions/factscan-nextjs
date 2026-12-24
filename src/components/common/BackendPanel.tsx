"use client";

import { useState } from "react";
import {
  useBackendHealthQuery,
  useBackendItemsQuery,
  useCreateBackendItemMutation,
} from "@/hooks/useBackend";
import { normalizeApiError } from "@/lib/api";
import { API_PROXY_PREFIX, getPublicApiBaseUrl } from "@/lib/api/config";

// Where browser requests go: the same-origin proxy (which forwards to the
// server-only API_BASE_URL) or, in direct mode, NEXT_PUBLIC_API_BASE_URL.
// Read the flag directly (not shouldUseSameOriginProxy) so SSR and client agree.
const API_URL =
  process.env.NEXT_PUBLIC_USE_DIRECT_API !== "true"
    ? `${API_PROXY_PREFIX} → API_BASE_URL`
  : getPublicApiBaseUrl() || "(NEXT_PUBLIC_API_BASE_URL not set)";

export default function BackendPanel() {
  const [name, setName] = useState("");

  const healthQuery = useBackendHealthQuery();
  const itemsQuery = useBackendItemsQuery();
  const createItemMutation = useCreateBackendItemMutation();

  const health = healthQuery.data ?? null;
  const items = itemsQuery.data ?? [];
  const loading = healthQuery.isLoading || itemsQuery.isLoading;
  const submitting = createItemMutation.isPending;

  const rawError =
    createItemMutation.error ?? healthQuery.error ?? itemsQuery.error;
  const error = rawError ? normalizeApiError(rawError).message : null;

  function handleRefresh() {
    void Promise.all([healthQuery.refetch(), itemsQuery.refetch()]);
  }

  function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    createItemMutation.mutate(
      { name: trimmed },
      {
        onSuccess: () => {
          setName("");
        },
      }
    );
  }

  return (
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Backend (Mock Data Mode)
          </h2>
          <p className="text-sm text-zinc-400">
            API: <code className="text-zinc-300">{API_URL}</code>
            {health?.mode && (
              <>
                {" "}
                · Mode: <code className="text-zinc-300">{health.mode}</code>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              health?.status === "ok"
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-amber-500/15 text-amber-400"
            }`}
          >
            {loading
              ? "Checking..."
              : health?.status === "ok"
                ? "Mock Backend Connected"
                : "Backend Disconnected"}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <form onSubmit={handleCreateItem} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a mock item..."
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Add Item"}
        </button>
      </form>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-zinc-500">No items stored yet.</p>
        ) : (
          <ul className="divide-y divide-zinc-800 rounded-lg border border-zinc-800 bg-zinc-950/60">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between px-4 py-2.5 text-sm"
              >
                <span className="text-zinc-200">{item.name}</span>
                <span className="text-xs text-zinc-500">
                  #{item.id} · {new Date(item.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
