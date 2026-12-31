import type { Metadata } from "next";
import {
  Geist_Mono,
  Noto_Serif_Devanagari,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Red_Hat_Display,
} from "next/font/google";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import HideOnAuthPages from "@/components/common/HideOnAuthPages";
import QueryProvider from "@/components/providers/QueryProvider";
import ToastProvider from "@/components/providers/ToastProvider";
import { IS_INDEXING_DISABLED } from "@/lib/indexing";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  variable: "--font-devanagari-serif",
  subsets: ["devanagari"],
  weight: ["700", "800"],
});

/** The mobile app's font: login and onboarding only, so not preloaded. */
const redHatDisplay = Red_Hat_Display({
  variable: "--font-red-hat-display",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FactsScan — See Beyond the Label",
    template: "%s | FactsScan",
  },
  description:
    "FactsScan helps Indian families inspect packaged foods with independent nutrition scores, ingredient warnings, and healthier verified alternatives.",
  keywords: [
    "FactsScan",
    "packaged food scanner",
    "nutrition label checker",
    "food health score India",
    "ingredient warnings",
    "healthy grocery swaps",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "FactsScan — See Beyond the Label",
    description:
      "Inspect packaged foods with independent health scores, ingredient warnings, and verified Grade A & B alternatives.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FactsScan — See Beyond the Label",
    description:
      "Inspect packaged foods with independent health scores, ingredient warnings, and verified Grade A & B alternatives.",
  },
  robots: {
    index: !IS_INDEXING_DISABLED,
    follow: !IS_INDEXING_DISABLED,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} ${geistMono.variable} ${notoSerifDevanagari.variable} ${redHatDisplay.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <QueryProvider>
          <HideOnAuthPages>
            <Header />
          </HideOnAuthPages>
          {children}
          <HideOnAuthPages>
            <Footer />
          </HideOnAuthPages>
          <ToastProvider />
        </QueryProvider>
      </body>
    </html>
  );
}
