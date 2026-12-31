import Link from "next/link";
import { ChevronRightIcon } from "@/components/explore-store/StoreIcons";
import { getGradeMeta } from "@/components/explore-store/storeService";
import type { HealthGrade } from "@/components/explore-store/types";
import { ROUTES } from "@/lib/routes";
import type { ExploreStoreBrand } from "@/types/exploreStore";

const CRUMB_LINK_CLASS = "shrink-0 transition-colors hover:text-[#0A5C2B]";

export default function BrandHeader({ brand }: { brand: ExploreStoreBrand }) {
  const gradeMeta = brand.average_grade
    ? getGradeMeta(brand.average_grade as HealthGrade)
    : undefined;

  return (
    <div className="mx-auto max-w-[1248px] px-4 pt-4 sm:px-6 sm:pt-6">
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-1.5 text-[13px] font-semibold text-[#4A5E52]"
      >
        <Link href={ROUTES.home} className={CRUMB_LINK_CLASS}>
          Home
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[#8AA093]" />
        <Link href={ROUTES.store.root} className={CRUMB_LINK_CLASS}>
          Explore Store
        </Link>
        <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-[#8AA093]" />
        <span aria-current="page" className="truncate font-bold text-[#14261B]">
          {brand.name}
        </span>
      </nav>

      <div className="flex items-center gap-3.5 pb-2 pt-5 sm:gap-[18px] sm:pb-3 sm:pt-8">
        {/* The API sends no logo yet, so the brand's initial stands in. */}
        <span
          aria-hidden="true"
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-[#DCE5DF] bg-[#E8F5EC] text-[26px] font-black text-[#0D5E33] sm:h-[84px] sm:w-[84px] sm:text-[34px]"
        >
          {brand.name.trim().charAt(0).toUpperCase()}
        </span>

        <div className="min-w-0">
          <h1 className="text-[26px] font-black leading-[1.1] tracking-[-0.02em] text-[#0D5E33] [overflow-wrap:anywhere] sm:text-[36px] lg:text-[44px]">
            {brand.name}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[14px] font-semibold text-[#4A5E52] sm:text-base">
            <span>
              {brand.total_products}{" "}
              {brand.total_products === 1 ? "product" : "products"}
            </span>
            {gradeMeta ? (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true">·</span>
                average grade
                <b
                  className="grid h-6 w-6 place-items-center rounded-lg text-[13px] font-black text-white"
                  style={{ backgroundColor: gradeMeta.bgColor }}
                >
                  {brand.average_grade}
                </b>
              </span>
            ) : (
              <span>· not rated yet</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
