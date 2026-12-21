import {
  FileTextIcon,
  MapPinIcon,
  ScanBarcodeIcon,
  ShieldCheckIcon,
} from "./StoreIcons";

const TRUST_ITEMS = [
  {
    title: "47,000+ products scored",
    description: "Packaged foods sold across India, and growing every week",
    Icon: ScanBarcodeIcon,
  },
  {
    title: "No paid rankings",
    description: "Brands can't pay to change a score, grade or ranking",
    Icon: ShieldCheckIcon,
  },
  {
    title: "Scores from the label, not marketing",
    description: "Based only on ingredients, nutrition and processing",
    Icon: FileTextIcon,
  },
  {
    title: "Made in India",
    description: "Built for Indian foods, labels and eating habits",
    Icon: MapPinIcon,
  },
] as const;

export default function StoreTrustStrip() {
  return (
    <section
      className="mx-auto mt-7 grid max-w-[1248px] grid-cols-1 gap-3 px-4 sm:mt-10 sm:grid-cols-2 sm:gap-3.5 sm:px-6 xl:grid-cols-4"
      aria-label="Why trust FactsScan"
    >
      {TRUST_ITEMS.map(({ title, description, Icon }) => (
        <div
          key={title}
          className="flex items-start gap-3 rounded-[20px] border border-[#DCE5DF] bg-white p-3.5 sm:gap-3.5 sm:p-4 lg:p-5"
        >
          <span className="mt-1 grid h-[46px] w-[46px] flex-none place-items-center rounded-[14px] bg-[#EBF7EF] text-[#007A37]">
            <Icon className="h-[22px] w-[22px]" />
          </span>
          <div>
            <b className="block text-[16px] font-black leading-[1.25] text-[#14261B] color: var(--ink);">
              {title}
            </b>
            <span className="mt-1 block text-[13.8px] font-medium  text-[#4A5E52]">
              {description}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}

