import type { ReactNode } from "react";
import type { EditField, EditFieldKey } from "@/lib/onboarding/editFields";
import type { PersonalisationSummary } from "@/types/onboarding";
import EditorLayout from "./EditorLayout";
import { Bone, SkeletonStatus } from "./Skeleton";

function times(count: number) {
  return Array.from({ length: count }, (_, index) => index);
}

/** White option tiles, like `OptionTile`. */
function Tiles({ count, className }: { count: number; className: string }) {
  return times(count).map((i) => (
    <div
      key={i}
      className={`flex items-center gap-3 rounded-[18px] bg-white px-3.5 py-3 ${className}`}
    >
      <Bone className="h-11 w-11 shrink-0 rounded-xl" />
      <Bone className="h-4 w-1/2 rounded-md" />
    </div>
  ));
}

const STAGE = "h-[clamp(230px,27vw,380px)] shrink-0 rounded-3xl bg-[#D3E3D9]!";

/** Placeholder content; sizes follow the matching edit step. */
function StepBones({ fieldKey }: { fieldKey: EditFieldKey }) {
  switch (fieldKey) {
    case "gender":
      return (
        <div className="flex gap-3 lg:gap-[22px]">
          {times(2).map((i) => (
            <div
              key={i}
              className="flex h-[clamp(270px,28vw,400px)] flex-1 flex-col items-center gap-4 rounded-3xl bg-white px-2 pt-5 pb-5"
            >
              <Bone className="h-[26px] w-20 shrink-0 rounded-md" />
              <Bone className="min-h-0 w-1/2 flex-1 rounded-3xl" />
            </div>
          ))}
        </div>
      );
    case "age":
      return (
        <div className="flex flex-col gap-5 md:flex-row md:items-center lg:gap-9">
          <Bone className={`${STAGE} md:flex-[1_1_0%]`} />
          <div className="flex flex-col gap-6 md:flex-[1.35_1_0%]">
            <Bone className="h-[104px] w-1/3 self-center rounded-[22px]" />
            <div className="h-px bg-[#CFE0D6]" />
            <Bone className="h-14 w-full rounded-[14px]" />
          </div>
        </div>
      );
    case "height":
      return (
        <div className="flex flex-col gap-[18px] md:flex-row md:items-center lg:gap-9">
          <Bone className={`${STAGE} md:flex-[1.2_1_0%]`} />
          <div className="flex flex-col items-center gap-[26px] md:min-w-[300px] md:flex-[1_1_0%]">
            <Bone className="h-[52px] w-[164px] rounded-[14px]" />
            <Bone className="h-[60px] w-[260px] rounded-2xl" />
          </div>
        </div>
      );
    case "weight":
      return (
        <div className="flex flex-col gap-6">
          <Bone className="h-[clamp(300px,28vw,370px)] rounded-3xl bg-[#D3E3D9]!" />
          <Bone className="h-[60px] w-[260px] self-center rounded-2xl" />
        </div>
      );
    case "activity":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <Tiles count={5} className="min-h-[104px]" />
        </div>
      );
    case "health-priority":
      return (
        <div className="flex flex-col gap-6">
          {times(2).map((i) => (
            <div key={i}>
              <Bone className="mb-3 h-6 w-40 rounded-md" />
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <Tiles count={3} className="min-h-[68px]" />
              </div>
            </div>
          ))}
        </div>
      );
    case "diet":
      return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">
          <Tiles count={2} className="min-h-[92px]" />
        </div>
      );
    case "allergens":
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
          <Tiles
            count={12}
            className="min-h-[110px] max-sm:flex-col max-sm:justify-center sm:min-h-[72px]"
          />
        </div>
      );
  }
}

/** One detail while its data loads. The title and "All details" already work. */
export default function EditorSkeleton({
  field,
  summary,
  nav,
  onClose,
}: {
  field: EditField;
  /** `null` while it is loading too. */
  summary: PersonalisationSummary | null;
  nav: ReactNode;
  onClose: () => void;
}) {
  const disclaimer =
    field.key !== "health-priority" ? null : summary ? (
      summary.condition_goal_disclaimer
    ) : (
      // As many lines as the usual text: two, or three on phones.
      ["w-11/12", "w-4/5", "w-1/2 sm:hidden"].map((width) => (
        <span key={width} className={`flex h-[1lh] items-center ${width}`}>
          <Bone className="h-3 w-full rounded-md" />
        </span>
      ))
    );

  return (
    <EditorLayout
      field={field}
      nav={nav}
      disclaimer={disclaimer}
      onClose={onClose}
    >
      <SkeletonStatus />
      <div aria-hidden="true" className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center py-[22px]">
          <StepBones fieldKey={field.key} />
        </div>
        <Bone className="mt-2.5 mb-1 h-14 w-full self-end rounded-2xl sm:w-60" />
      </div>
    </EditorLayout>
  );
}
