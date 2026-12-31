import type { Metadata } from "next";
import MySubscriptionPageClient from "@/components/my-subscription/MySubscriptionPageClient";

export const metadata: Metadata = {
  title: "My subscription",
  robots: { index: false, follow: false },
};

/** Logged-in customers only; `src/proxy.ts` sends guests to `/login`. */
export default function MySubscriptionPage() {
  return (
    <main className="w-full flex-1 bg-white text-[#14261B]">
      <MySubscriptionPageClient />
    </main>
  );
}
