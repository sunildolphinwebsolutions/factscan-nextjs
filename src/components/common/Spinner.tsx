interface SpinnerProps {
  className?: string;
  label?: string;
}

/** Accessible loading spinner; inherits the current text colour. */
export default function Spinner({ className = "w-5 h-5", label }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center">
      <svg
        className={`animate-spin ${className}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="3"
        />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{label ?? "Loading"}</span>
    </span>
  );
}
