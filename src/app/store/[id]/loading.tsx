export default function ProductDetailLoading() {
  return (
    <main className="w-full flex-1 bg-white px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px] animate-pulse space-y-8">
        <div className="h-4 w-56 rounded-full bg-[#E5E7EB]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-80 rounded-3xl bg-[#F3F4F6] lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-8 w-3/4 rounded-xl bg-[#E5E7EB]" />
            <div className="h-5 w-1/3 rounded-lg bg-[#E5E7EB]" />
            <div className="h-32 rounded-2xl bg-[#F3F4F6]" />
            <div className="h-24 rounded-2xl bg-[#F3F4F6]" />
          </div>
        </div>
      </div>
    </main>
  );
}

