export default function BrandLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading brand"
      className="w-full flex-1 bg-white"
    >
      <div className="mx-auto max-w-[1248px] animate-pulse px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="h-4 w-48 rounded-full bg-[#E5E7EB]" />
        <div className="flex items-center gap-3.5 pb-2 pt-5 sm:gap-[18px] sm:pb-3 sm:pt-8">
          <div className="h-16 w-16 shrink-0 rounded-full bg-[#E5E7EB] sm:h-[84px] sm:w-[84px]" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="h-8 w-40 max-w-full rounded-xl bg-[#E5E7EB] sm:h-10 sm:w-56" />
            <div className="h-4 w-44 max-w-full rounded-full bg-[#F3F4F6]" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-7 py-3 sm:py-5 lg:grid-cols-[272px_minmax(0,1fr)]">
          <div className="hidden h-[640px] rounded-[22px] bg-[#F3F4F6] lg:block" />
          <div>
            <div className="mb-3.5 h-[46px] rounded-xl bg-[#F3F4F6]" />
            <div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2 min-[375px]:gap-2.5 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4 xl:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 rounded-[20px] bg-[#F3F4F6] sm:h-80 sm:rounded-[22px]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
