import type { EditField, EditFieldKey } from "@/lib/onboarding/editFields";
import type { PersonalisationSummary } from "@/types/onboarding";
import EditorLayout from "./EditorLayout";
import { Bone, SkeletonStatus } from "./Skeleton";

/** Layout of the step's content area, as passed to `OnboardingStepShell`. */
const BODY_CLASS: Partial<Record<EditFieldKey, string>> = {
  age: "items-center justify-evenly gap-2.5 px-5",
  height: "gap-3 pl-5",
  weight: "items-center justify-evenly gap-4",
  "health-priority": "gap-3.5 px-5",
};

function times(count: number) {
  return Array.from({ length: count }, (_, index) => index);
}

function HealthCards({ count }: { count: number }) {
  return (
    <>
      <Bone className="h-5 w-36 shrink-0 rounded-md" />
      <div className="grid shrink-0 grid-cols-3 gap-3">
        {times(count).map((i) => (
          <div
            key={i}
            className="flex min-h-[102px] flex-col items-center justify-center rounded-[16px] border-[1.5px] border-[#E6E6EA] px-1 pt-4 pb-2 sm:min-h-[128px] [@media(max-height:800px)]:min-h-[96px]"
          >
            <Bone className="h-[38px] w-[38px] rounded-full sm:h-12 sm:w-12" />
            <Bone className="mt-2 h-3.5 w-3/5 rounded-md" />
          </div>
        ))}
      </div>
    </>
  );
}

/** Placeholder content; sizes follow the matching `Signup…Step`. */
function StepBones({ fieldKey }: { fieldKey: EditFieldKey }) {
  switch (fieldKey) {
    case "gender":
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 min-[360px]:[@media(min-height:721px)]:gap-7 sm:flex-row">
          {times(2).map((i) => (
            <div
              key={i}
              className="flex max-h-[212px] min-h-[132px] w-[188px] flex-1 flex-col items-center gap-3 rounded-[28px] bg-[#F9F9F9] px-3 pt-4 pb-4 sm:h-full sm:max-h-[320px] sm:max-w-[250px]"
            >
              <Bone className="h-5 w-16 shrink-0 rounded-md" />
              <Bone className="min-h-0 w-3/5 flex-1 rounded-[24px]" />
            </div>
          ))}
        </div>
      );
    case "age":
      return (
        <>
          <Bone className="max-h-[204px] min-h-[96px] w-[180px] flex-1 rounded-[32px] sm:max-h-[260px]" />
          <div className="grid h-[86px] w-full shrink-0 grid-cols-[1fr_1fr_86px_1fr_1fr] items-center gap-1 sm:h-[98px] sm:grid-cols-[1fr_1fr_98px_1fr_1fr] [@media(max-height:720px)]:h-[70px] [@media(max-height:720px)]:grid-cols-[1fr_1fr_70px_1fr_1fr]">
            {times(5).map((i) => (
              <Bone
                key={i}
                className={
                  i === 2
                    ? "h-full w-full rounded-[18px]"
                    : "h-6 w-8 justify-self-center rounded-md"
                }
              />
            ))}
          </div>
          <div className="h-px w-full shrink-0 bg-[#E8E8EC]" />
          <div className="flex w-full max-w-[400px] shrink-0 flex-col items-center min-[360px]:w-[84%]">
            <Bone className="h-5 w-36 rounded-md" />
            <Bone className="mt-2.5 mb-6 h-[50px] w-full rounded-[12px]" />
          </div>
        </>
      );
    case "height":
      return (
        <>
          <Bone className="mr-5 h-[50px] w-[136px] shrink-0 self-center rounded-[12px]" />
          <div className="flex min-h-[230px] flex-1 gap-3">
            <div className="relative min-w-0 flex-1">
              <Bone className="absolute bottom-0 left-[38%] h-[80%] w-[45%] -translate-x-1/2 rounded-[32px] sm:left-[42%]" />
              <Bone className="absolute top-0 right-0 h-12 w-[112px] rounded-[12px] ring-4 ring-white" />
            </div>
            <div className="flex w-[100px] shrink-0 flex-col items-end justify-between overflow-hidden py-2 pr-5 sm:w-[116px]">
              {times(21).map((i) => (
                <Bone
                  key={i}
                  className={`h-0.5 rounded-full ${i % 5 === 0 ? "w-[58px]" : "w-[21px]"}`}
                />
              ))}
            </div>
          </div>
        </>
      );
    case "weight":
      return (
        <>
          <Bone className="max-h-[290px] min-h-[110px] w-[200px] flex-1 rounded-[32px] sm:max-h-[360px]" />
          <div className="flex h-[86px] w-full shrink-0 items-center justify-between overflow-hidden sm:h-24 [@media(max-height:720px)]:h-16">
            {times(31).map((i) => (
              <Bone
                key={i}
                className={`w-0.5 rounded-full ${i % 5 === 0 ? "h-[70%]" : "h-[28%]"}`}
              />
            ))}
          </div>
          <Bone className="h-[52px] w-[112px] shrink-0 rounded-[12px]" />
        </>
      );
    case "activity":
      return (
        <div className="grid max-h-[600px] flex-[1_0_auto] auto-rows-[minmax(112px,1fr)] grid-cols-2 gap-4 [@media(max-height:720px)]:gap-2.5">
          {times(5).map((i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center rounded-[20px] bg-[#F9F9F9] px-2.5 py-2"
            >
              <Bone className="mb-3 h-14 w-14 rounded-full sm:h-16 sm:w-16 [@media(max-height:720px)]:mb-1 [@media(max-height:720px)]:h-10 [@media(max-height:720px)]:w-10" />
              <Bone className="h-4 w-1/2 rounded-md" />
              <Bone className="mt-2 h-3 w-3/4 rounded-md" />
            </div>
          ))}
        </div>
      );
    case "health-priority":
      return (
        <>
          <HealthCards count={3} />
          <HealthCards count={3} />
        </>
      );
    case "diet":
      return (
        <div className="flex flex-col gap-3 sm:gap-4">
          {times(2).map((i) => (
            <div
              key={i}
              className="flex min-h-[70px] items-center gap-[22px] rounded-[14px] border-[1.5px] border-[#E6E6EA] px-[22px] py-3 sm:min-h-[84px]"
            >
              <Bone className="h-[38px] w-[38px] shrink-0 rounded-full" />
              <Bone className="h-[18px] w-32 rounded-md" />
            </div>
          ))}
        </div>
      );
    case "allergens":
      return (
        <div className="grid shrink-0 grid-cols-3 gap-2.5 pb-1 min-[380px]:gap-4 sm:gap-3.5">
          {times(12).map((i) => (
            <div
              key={i}
              className="flex min-h-[116px] flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] border-[#E6E6EA] px-1.5 py-2.5 sm:min-h-[132px]"
            >
              <Bone className="h-[54px] w-[54px] rounded-full sm:h-16 sm:w-16" />
              <Bone className="h-3.5 w-3/5 rounded-md" />
            </div>
          ))}
        </div>
      );
  }
}

/** One detail while its data loads. The title and "Back" already work. */
export default function EditorSkeleton({
  field,
  summary,
  onClose,
}: {
  field: EditField;
  /** `null` while it is loading too. */
  summary: PersonalisationSummary | null;
  onClose: () => void;
}) {
  const disclaimer =
    field.key !== "health-priority" ? null : summary ? (
      summary.condition_goal_disclaimer
    ) : (
      // As many lines as the usual text: two, or three on phones.
      ["w-11/12", "w-4/5", "w-1/2 sm:hidden"].map((width) => (
        <span
          key={width}
          className={`mx-auto flex h-[1lh] items-center ${width}`}
        >
          <Bone className="h-3 w-full rounded-md" />
        </span>
      ))
    );

  return (
    <EditorLayout field={field} disclaimer={disclaimer} onClose={onClose}>
      <SkeletonStatus />
      <div aria-hidden="true" className="flex min-h-0 flex-1 flex-col">
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden py-5 [@media(max-height:720px)]:py-2.5 ${BODY_CLASS[field.key] ?? "px-5"}`}
        >
          <StepBones fieldKey={field.key} />
        </div>
        <div className="shrink-0 px-5 pt-3 pb-4 sm:pb-0 [@media(max-height:720px)]:pb-2">
          <Bone className="h-12 w-full rounded-[12px] sm:h-[54px]" />
        </div>
      </div>
    </EditorLayout>
  );
}
