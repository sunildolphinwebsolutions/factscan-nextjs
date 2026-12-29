import type { Metadata } from "next";
import LoginPageClient from "@/components/auth/LoginPageClient";

export const metadata: Metadata = {
  title: "Log in or sign up",
  robots: { index: false, follow: true },
};

/** Guests only; `src/proxy.ts` sends logged-in users on. */
export default function LoginPage() {
  return <LoginPageClient />;
}
