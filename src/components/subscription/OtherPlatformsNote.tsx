import { getPlatformLabel } from "@/lib/subscriptionDisplay";

/** Warns a customer who has active plans on several platforms. */
export default function OtherPlatformsNote({
  platforms,
}: {
  platforms: string[] | undefined;
}) {
  if (!platforms?.length) return null;
  return (
    <p className="mt-3 rounded-xl bg-[#FFF7DB] px-3.5 py-2.5 text-[14px] leading-5 font-semibold text-[#6B4E00]">
      You also have an active plan on{" "}
      {platforms.map(getPlatformLabel).join(" and ")}. Check that you are not
      paying twice.
    </p>
  );
}
