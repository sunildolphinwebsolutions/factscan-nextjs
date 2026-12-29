import type { ReactNode, Ref } from "react";
import { ChevronLeft } from "lucide-react";
import type { EditField } from "@/lib/onboarding/editFields";

interface EditorLayoutProps {
  field: EditField;
  /** Shown under the title. */
  disclaimer?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
  isBackDisabled?: boolean;
  /** Back to the list. */
  onClose: () => void;
  children: ReactNode;
}

/** Back button and title of one detail, shared by the editor and its skeleton. */
export default function EditorLayout({
  field,
  disclaimer,
  headingRef,
  isBackDisabled = false,
  onClose,
  children,
}: EditorLayoutProps) {
  return (
    // The steps need a bounded height: they scroll inside it, above "Save".
    <div className="mx-auto flex h-[calc(100dvh-90px)] max-h-[820px] min-h-[480px] w-full max-w-[600px] flex-col pt-4 pb-2 sm:pt-6 sm:pb-8">
      <div className="grid shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-5">
        <button
          type="button"
          onClick={onClose}
          disabled={isBackDisabled}
          aria-label="Back to all details"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border-[1.5px] border-fs-app-green bg-white text-[#007A37] transition hover:bg-fs-app-mint focus-visible:ring-3 focus-visible:ring-fs-app-green/35 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-center text-[20px] leading-tight font-extrabold tracking-tight text-balance outline-none sm:text-[24px]"
        >
          {field.title}
        </h1>
      </div>

      {disclaimer && (
        <div className="mt-3 shrink-0 px-5 text-center text-[13px] leading-snug font-medium text-pretty text-[#5F6E65] sm:text-[14px]">
          {disclaimer}
        </div>
      )}

      {children}
    </div>
  );
}
