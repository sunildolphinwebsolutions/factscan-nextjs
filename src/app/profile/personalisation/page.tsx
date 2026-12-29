import type { Metadata } from "next";
import { Suspense } from "react";
import PersonalisationPageClient, {
  PersonalisationListSkeleton,
} from "@/components/personalisation/PersonalisationPageClient";

export const metadata: Metadata = {
  title: "Edit Personalisation Details",
  robots: { index: false, follow: false },
};

/** Logged-in customers only; `src/proxy.ts` sends guests to `/login`. */
export default function PersonalisationPage() {
  return (
    <main className="w-full flex-1 bg-white text-[#14261B]">
      {/* The open field is in the URL (`?edit=…`). */}
      <Suspense fallback={<PersonalisationListSkeleton />}>
        <PersonalisationPageClient />
      </Suspense>
    </main>
  );
}
