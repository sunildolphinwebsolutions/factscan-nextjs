import Link from "next/link";
import { ROUTES } from "@/lib/routes";

export default function BrandNotFound() {
  return (
    <main className="flex w-full flex-1 items-center justify-center bg-white px-4 py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[#007A37]">
          404 · Brand Not Found
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#111827]">
          We couldn&apos;t find that brand
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          It may have no products yet, or the address might be incorrect.
        </p>
        <Link
          href={ROUTES.store.root}
          className="mt-6 inline-block rounded-full bg-[#007A37] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00612B]"
        >
          Back to Explore Store
        </Link>
      </div>
    </main>
  );
}
