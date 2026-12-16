export default function ExploreStoreLoading() {
  return (
    <main className="w-full flex-1 bg-white">
      <section className="w-full bg-[linear-gradient(180deg,#FFF7CC_0%,#FFFFFF_100%)] px-4 pb-10 pt-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1200px] animate-pulse space-y-5">
          <div className="h-4 w-36 rounded-full bg-[#E5E7EB]" />
          <div className="h-10 w-2/3 max-w-[460px] rounded-xl bg-[#E5E7EB]" />
          <div className="h-12 w-full max-w-[640px] rounded-full bg-[#E5E7EB]" />
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 lg:px-12">
        <div className="grid animate-pulse grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB]"
            />
          ))}
        </div>
      </section>
    </main>
  );
}

