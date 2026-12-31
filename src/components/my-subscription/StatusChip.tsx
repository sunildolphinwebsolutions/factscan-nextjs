import { formatStatus } from "@/lib/subscriptionDisplay";

export default function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[12px] leading-4 font-bold whitespace-nowrap ${
        status === "active"
          ? "bg-[#DDF3E5] text-[#00602B]"
          : "bg-[#ECEFED] text-[#45564B]"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}
