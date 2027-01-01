import type { ReactNode, Ref } from "react";
import BackButton from "@/components/common/BackButton";
import type { EditField } from "@/lib/onboarding/editFields";

interface EditorLayoutProps {
  field: EditField;
  /** The other details (`DetailsNav`). */
  nav: ReactNode;
  /** Shown under the title. */
  disclaimer?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
  isBackDisabled?: boolean;
  /** Back to the list. */
  onClose: () => void;
  children: ReactNode;
}

/** Back link and title of one detail, shared by the editor and its skeleton. */
export default function EditorLayout({
  field,
  nav,
  disclaimer,
  headingRef,
  isBackDisabled = false,
  onClose,
  children,
}: EditorLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1248px] items-start gap-7 px-4 pt-3.5 pb-5 sm:px-6 lg:pt-8 lg:pb-12">
      {nav}
      <div className="flex min-h-[640px] min-w-0 flex-1 flex-col rounded-[28px] bg-[#EEF6F1] p-3.5 sm:p-6 lg:p-[clamp(24px,2.4vw,36px)]">
        <BackButton
          label="All details"
          onClick={onClose}
          disabled={isBackDisabled}
          className="self-start"
        />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-0.5 text-[clamp(26px,2.6vw,36px)] leading-[1.15] font-extrabold tracking-[-0.035em] text-balance outline-none"
        >
          {field.title}
        </h1>

        {disclaimer && (
          <div className="mt-2 max-w-[720px] text-[14px] leading-normal font-medium text-pretty text-[#4B5A51]">
            {disclaimer}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
