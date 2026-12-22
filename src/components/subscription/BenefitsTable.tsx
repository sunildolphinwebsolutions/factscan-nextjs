import type { BenefitCell, BenefitsContent } from "@/types/subscription";
import { CheckIcon, CrossIcon } from "./SubscriptionIcons";

interface BenefitsTableProps {
  benefits: BenefitsContent;
}

function renderBenefitCell(cell: BenefitCell | undefined | null) {
  if (!cell) {
    return (
      <span className="text-[#6b7280]" aria-label="Not available">
        —
      </span>
    );
  }

  if (cell.type === "icon") {
    if (cell.value === "check") {
      return <CheckIcon className="w-4 h-4 text-[#0d5e33]" />;
    }
    if (cell.value === "cross") {
      return (
        <span className="text-[#9ca3af]" aria-label="Not included">
          <CrossIcon className="w-4 h-4" />
        </span>
      );
    }
  }

  if (cell.type === "text" && cell.text) {
    return <span>{cell.text}</span>;
  }

  if (cell.text) {
    return <span>{cell.text}</span>;
  }

  return (
    <span className="text-[#6b7280]" aria-label="Not included">
      —
    </span>
  );
}

export default function BenefitsTable({ benefits }: BenefitsTableProps) {
  if (!Array.isArray(benefits.rows) || benefits.rows.length === 0) {
    return null;
  }

  const headerMap = new Map(
    (benefits.headers ?? []).map((header) => [header.key, header.label])
  );
  const featureHeader = headerMap.get("feature") ?? "Features";
  const freeHeader = headerMap.get("free") ?? "Free";
  const proHeader = headerMap.get("pro") ?? "Pro";

  return (
    <section aria-labelledby="comparison-heading">
      <h2
        id="comparison-heading"
        className="text-2xl sm:text-[28px] font-extrabold tracking-tight mb-4"
        style={{ color: "var(--fs-green-heading, #0d5e33)" }}
      >
        {benefits.title}
      </h2>

      <div className="rounded-2xl overflow-hidden border border-[#e5e7eb] bg-white">
        <div className="grid grid-cols-12 px-4 py-3 sm:px-6 text-xs sm:text-sm font-bold bg-[#eaf6ee] text-[#0d5e33]">
          <div className="col-span-6 sm:col-span-8">{featureHeader}</div>
          <div className="col-span-3 sm:col-span-2 text-center">
            {freeHeader}
          </div>
          <div className="col-span-3 sm:col-span-2 text-center">
            {proHeader}
          </div>
        </div>

        <div className="divide-y divide-[#e5e7eb]">
          {benefits.rows.map((row) => (
            <div
              key={row.feature}
              className="grid grid-cols-12 items-center px-4 py-3.5 sm:px-6 text-xs sm:text-sm"
            >
              <div className="col-span-6 sm:col-span-8 font-medium text-[#1f2937] pr-2">
                {row.feature}
              </div>
              <div className="col-span-3 sm:col-span-2 flex justify-center text-[#374151] font-medium">
                {renderBenefitCell(row.free)}
              </div>
              <div className="col-span-3 sm:col-span-2 flex justify-center text-[#374151] font-medium">
                {renderBenefitCell(row.pro)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
