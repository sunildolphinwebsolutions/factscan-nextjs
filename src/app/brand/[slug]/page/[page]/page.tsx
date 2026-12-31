import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BrandPage from "@/components/brand/BrandPage";
import { buildBrandMetadata } from "@/components/brand/brandPageData";

type Props = PageProps<"/brand/[slug]/page/[page]">;

/** See `/brand/[slug]/page.tsx`. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return [{ slug: "unknown", page: "2" }];
}

/** Page 1 lives at `/brand/[slug]`, so each list has only one URL. */
async function readParams(params: Props["params"]) {
  const { slug, page } = await params;
  if (!/^[1-9]\d{0,5}$/.test(page)) notFound();
  if (page === "1") permanentRedirect(`/brand/${encodeURIComponent(slug)}`);
  return { slug, page: Number(page) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await readParams(params);
  return buildBrandMetadata(slug, page);
}

export default async function Page({ params }: Props) {
  const { slug, page } = await readParams(params);
  return <BrandPage slug={slug} page={page} />;
}
