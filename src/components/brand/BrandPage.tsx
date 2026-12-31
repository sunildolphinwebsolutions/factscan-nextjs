import { mapApiProductToStoreProduct } from "@/components/explore-store/exploreStoreMappers";
import { buildBrandJsonLd, serializeJsonLd } from "@/lib/seo";
import BrandHeader from "./BrandHeader";
import BrandCatalogClient from "./BrandCatalogClient";
import { loadBrandPage } from "./brandPageData";

interface BrandPageProps {
  slug: string;
  page: number;
}

/** Shared by `/brand/[slug]` (page 1) and `/brand/[slug]/page/[page]`. */
export default async function BrandPage({ slug, page }: BrandPageProps) {
  const { brand, filters, products } = await loadBrandPage(slug, page);
  const items = products.items.map(mapApiProductToStoreProduct);

  return (
    <main className="w-full flex-1 overflow-x-clip bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            buildBrandJsonLd(brand, items, products.pagination)
          ),
        }}
      />
      <BrandHeader brand={brand} />
      <BrandCatalogClient
        key={`${brand.id}-${page}`}
        brand={{ id: brand.id, name: brand.name }}
        products={items}
        pagination={products.pagination}
        categories={filters.categories}
        diets={filters.diets}
        nutrition={filters.nutrition}
        allergies={filters.allergies}
      />
    </main>
  );
}
