import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const BASE_CLASS =
  "cursor-pointer items-center text-[#007A37] transition focus-visible:ring-3 focus-visible:ring-[#007A37]/35 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

const VARIANT_CLASS = {
  /** Arrow and label. */
  text: "-ml-1 inline-flex min-h-11 shrink-0 gap-1.5 rounded-lg px-1 text-[15px] font-bold whitespace-nowrap underline-offset-4 not-disabled:hover:text-[#00662E] not-disabled:hover:underline",
  /** Arrow in a box, where a label does not fit. Needs a size in `className`. */
  icon: "flex shrink-0 justify-center rounded-[12px] border-[1.5px] border-[#B9D3C3] bg-white not-disabled:hover:border-[#007A37] not-disabled:hover:bg-[#EEF6F1]",
} as const;

interface BackButtonBaseProps {
  /** Where it goes, e.g. "All details". Read out only in the `icon` variant. */
  label: string;
  variant?: keyof typeof VARIANT_CLASS;
  className?: string;
}

interface BackLinkProps extends BackButtonBaseProps {
  href: string;
  /** Replaces the current history entry. */
  replace?: boolean;
}

interface BackActionProps extends BackButtonBaseProps {
  href?: undefined;
  onClick: () => void;
  disabled?: boolean;
}

/**
 * The one "go back" control of the site: a green arrow with the place it goes
 * back to. A link with `href`, otherwise a button. Not for carousels or paging.
 */
export default function BackButton(props: BackLinkProps | BackActionProps) {
  const { label, variant = "text", className = "" } = props;
  const isIcon = variant === "icon";
  const classes = `${BASE_CLASS} ${VARIANT_CLASS[variant]} ${className}`;
  const ariaLabel = isIcon ? label : undefined;
  const content = (
    <>
      <ArrowLeft size={isIcon ? 20 : 18} strokeWidth={2.4} aria-hidden="true" />
      {!isIcon && label}
    </>
  );

  if (props.href !== undefined) {
    return (
      <Link
        href={props.href}
        replace={props.replace}
        aria-label={ariaLabel}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {content}
    </button>
  );
}
