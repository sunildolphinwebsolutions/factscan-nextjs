import type { ProHighlightsContent } from "@/types/subscription";

interface ProHighlightsProps {
  highlights: ProHighlightsContent;
}

export default function ProHighlights({ highlights }: ProHighlightsProps) {
  if (!Array.isArray(highlights.items) || highlights.items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="pro-highlights-heading" className="mb-12 sm:mb-14">
      <h2
        id="pro-highlights-heading"
        className="text-xl sm:text-2xl font-extrabold tracking-tight mb-4"
        style={{ color: "var(--fs-green-heading, #0d5e33)" }}
      >
        {highlights.title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {highlights.items.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-white border border-[#e5e7eb] p-5"
          >
            <h3 className="text-base font-bold text-[#111827]">{item.title}</h3>
            <p className="mt-1.5 text-sm text-[#4b5563] leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
