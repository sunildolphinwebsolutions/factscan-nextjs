"use client";

import { useCallback, useEffect, useState } from "react";

interface HealthResponse {
  status: string;
  database: string;
  dbName?: string;
  dbUser?: string;
  error?: string;
}

interface Item {
  id: number;
  name: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function BackendPanel() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthRes, itemsRes] = await Promise.all([
        fetch(`${API_URL}/health`),
        fetch(`${API_URL}/api/items`),
      ]);

      const healthData = (await healthRes.json()) as HealthResponse;
      setHealth(healthData);

      if (itemsRes.ok) {
        const itemsData = (await itemsRes.json()) as Item[];
        setItems(itemsData);
      } else {
        setItems([]);
      }
    } catch (err) {
      setHealth(null);
      setError(
        err instanceof Error ? err.message : "Could not reach backend server"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });

      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error || "Failed to create item");
      }

      const created = (await res.json()) as Item;
      setItems((prev) => [created, ...prev]);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Backend &amp; PostgreSQL Connection
          </h2>
          <p className="text-sm text-zinc-400">
            API: <code className="text-zinc-300">{API_URL}</code>
            {health?.dbName && (
              <>
                {" "}
                · DB: <code className="text-zinc-300">{health.dbName}</code> (
                <code className="text-zinc-300">{health.dbUser}</code>)
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              health?.database === "connected"
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-amber-500/15 text-amber-400"
            }`}
          >
            {loading
              ? "Checking..."
              : health?.database === "connected"
                ? "PostgreSQL Connected"
                : "PostgreSQL Disconnected"}
          </span>
          <button
            type="button"
            onClick={() => void loadData()}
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
          placeholder="Add an item to PostgreSQL..."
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

