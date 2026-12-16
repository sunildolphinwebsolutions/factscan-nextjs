import Link from "next/link";
import { ROUTES } from "@/lib/routes";

export default function ProductNotFound() {
  return (
    <main className="flex w-full flex-1 items-center justify-center bg-white px-4 py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[#007A37]">
          404 · Product Not Found
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#111827]">
          We couldn&apos;t find that product
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          The product may have been removed or the URL might be incorrect.
          Browse verified packaged foods in the FactsScan Store.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ROUTES.store.root}
            className="rounded-full bg-[#007A37] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00612B]"
          >
            Back to Explore Store
          </Link>
          <Link
            href={ROUTES.store.basket}
            className="rounded-full border border-[#D1D5DB] bg-white px-5 py-2.5 text-sm font-bold text-[#111827] transition hover:bg-[#F3F4F6]"
          >
            View My Basket
          </Link>
        </div>
      </div>
    </main>
  );
}

