"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ROUTES } from "@/lib/routes";

interface StoreErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function StoreError({ error, reset }: StoreErrorProps) {
  useEffect(() => {
    console.error("Store route error:", error);
  }, [error]);

  return (
    <main className="flex w-full flex-1 items-center justify-center bg-white px-4 py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[#007A37]">
          FactsScan Store
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#111827]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          We couldn&apos;t load this store view right now. Please try again or
          return to the store catalog.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#007A37] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00612B]"
          >
            Try again
          </button>
          <Link
            href={ROUTES.store.root}
            className="rounded-full border border-[#D1D5DB] bg-white px-5 py-2.5 text-sm font-bold text-[#111827] transition hover:bg-[#F3F4F6]"
          >
            Explore Store
          </Link>
        </div>
      </div>
    </main>
  );
}

