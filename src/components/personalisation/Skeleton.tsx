/** One grey block of a loading placeholder; size and radius via `className`. */
export function Bone({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block bg-[#E4EBE6] motion-safe:animate-pulse ${className}`}
    />
  );
}

/** Tells screen readers that the placeholders around it are loading. */
export function SkeletonStatus() {
  return (
    <span role="status" className="sr-only">
      Loading your details…
    </span>
  );
}
