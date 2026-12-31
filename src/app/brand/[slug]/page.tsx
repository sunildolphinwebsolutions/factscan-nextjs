import type { Metadata } from "next";
import BrandPage from "@/components/brand/BrandPage";
import { buildBrandMetadata } from "@/components/brand/brandPageData";

/**
 * Every brand page is fully rendered before it is sent (and then cached), so
 * the products are in the HTML and unknown brands get a real 404 status.
 */
export const ensureStatic = "navigation";

/**
 * Brands are rendered on their first visit. Next.js requires one entry here;
 * this one is a 404, so the build does not depend on the backend.
 */
export function generateStaticParams() {
  return [{ slug: "unknown" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/brand/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return buildBrandMetadata(slug, 1);
}

export default async function Page({ params }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  return <BrandPage slug={slug} page={1} />;
}
