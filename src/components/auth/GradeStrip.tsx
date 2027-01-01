const GRADES = [
  { letter: "A", className: "bg-[#00843A] text-white" },
  { letter: "B", className: "bg-[#7CC243] text-[#0A2E18]" },
  { letter: "C", className: "bg-[#F2C300] text-[#0A2E18]" },
  { letter: "D", className: "bg-[#F58220] text-[#0A2E18]" },
  { letter: "E", className: "bg-[#D3222A] text-white" },
] as const;

interface GradeStripProps {
  /** Height and text size. */
  className: string;
}

/** Decorative A–E food grades the mascot stands on. */
export default function GradeStrip({ className }: GradeStripProps) {
  return (
    <div
      aria-hidden="true"
      className={`grid shrink-0 grid-cols-5 font-black select-none ${className}`}
    >
      {GRADES.map((grade) => (
        <span
          key={grade.letter}
          className={`flex items-center justify-center ${grade.className}`}
        >
          {grade.letter}
        </span>
      ))}
    </div>
  );
}
