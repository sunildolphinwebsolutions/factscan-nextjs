export default function MyBasketLoading() {
  return (
    <main className="w-full flex-1 bg-white pb-16">
      <section className="w-full bg-[linear-gradient(180deg,#FFF7CC,#ffffff)] px-4 pb-6 pt-6 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1200px] animate-pulse space-y-4">
          <div className="h-4 w-44 rounded-full bg-[#E5E7EB]" />
          <div className="h-9 w-64 rounded-xl bg-[#E5E7EB]" />
        </div>
      </section>

      <section className="mx-auto mt-6 max-w-[1200px] px-4 sm:px-8 lg:px-12">
        <div className="grid animate-pulse grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="h-28 rounded-2xl bg-[#F3F4F6]" />
            <div className="h-28 rounded-2xl bg-[#F3F4F6]" />
            <div className="h-28 rounded-2xl bg-[#F3F4F6]" />
          </div>
          <div className="h-80 rounded-2xl bg-[#F3F4F6] lg:col-span-4" />
        </div>
      </section>
    </main>
  );
}

