export default function SubscriptionSkeleton({
  isMember = false,
}: {
  /** The customer has Pro: their plan replaces the plans and highlights. */
  isMember?: boolean;
}) {
  return (
    <div
      className="min-h-screen bg-[#fafbf9] text-[#111827]"
      aria-busy="true"
      aria-label={isMember ? "Loading your plan" : "Loading subscription plans"}
    >
      <main className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
        {/* Hero skeleton */}
        <div className="mb-7 flex animate-pulse flex-col overflow-hidden rounded-[28px] bg-[#dff2e6] md:flex-row">
          <div className="flex min-w-0 flex-col items-start justify-center px-[22px] py-7 md:flex-[1.25_1_340px] md:p-[clamp(28px,3.6vw,52px)]">
            <div className="h-12 w-[230px] max-w-full rounded-xl bg-[#b7e1c6]" />
            <div className="mt-5 h-[clamp(83px,9.2vw,129px)] w-4/5 rounded-2xl bg-[#b7e1c6]" />
            <div className="mt-5 h-4 w-11/12 max-w-[460px] rounded-lg bg-[#c9e8d4]" />
            <div className="mt-3 h-4 w-3/5 max-w-[300px] rounded-lg bg-[#c9e8d4]" />
            <div className="mt-7 flex flex-wrap gap-x-[22px] gap-y-2.5">
              <div className="h-5 w-40 rounded-full bg-[#c9e8d4]" />
              <div className="h-5 w-36 rounded-full bg-[#c9e8d4]" />
              <div className="h-5 w-36 rounded-full bg-[#c9e8d4]" />
            </div>
            {!isMember && (
              <div className="mt-7 h-[54px] w-[190px] rounded-[14px] bg-[#b7e1c6]" />
            )}
          </div>
          <div className="flex min-w-0 items-end justify-center px-6 pt-6 md:flex-[1_1_300px]">
            <div className="aspect-[5/4] w-full max-w-[400px] rounded-t-full bg-[#c9e8d4]" />
          </div>
        </div>

        {isMember && (
          <div className="mb-12 h-[610px] animate-pulse rounded-[28px] bg-[#e5e7eb] sm:mb-14 md:h-[322px]" />
        )}

        {/* Plans + summary skeleton */}
        {!isMember && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-12 sm:mb-14">
            <div className="lg:col-span-7 animate-pulse">
              <div className="h-8 w-52 rounded-lg bg-[#e5e7eb] mb-2" />
              <div className="h-4 w-64 rounded-lg bg-[#eef0f3] mb-5" />
              <div className="space-y-3">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-2xl border-2 border-[#e5e7eb] bg-white px-4 py-4 sm:px-6 sm:py-5"
                  >
                    <div className="flex items-center gap-3.5 w-2/3">
                      <div className="w-5 h-5 rounded-full bg-[#e5e7eb]" />
                      <div className="space-y-2 flex-1">
                        <div className="h-5 w-32 rounded bg-[#e5e7eb]" />
                        <div className="h-3.5 w-40 rounded bg-[#eef0f3]" />
                      </div>
                    </div>
                    <div className="space-y-1.5 flex flex-col items-end">
                      <div className="h-3 w-10 rounded bg-[#eef0f3]" />
                      <div className="h-7 w-14 rounded bg-[#e5e7eb]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 animate-pulse">
              <div className="rounded-2xl bg-white border border-[#e5e7eb] p-5 sm:p-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#e5e7eb]">
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-[#eef0f3]" />
                    <div className="h-5 w-44 rounded bg-[#e5e7eb]" />
                  </div>
                  <div className="h-6 w-20 rounded-full bg-[#dff2e6]" />
                </div>
                <div className="py-4 space-y-3 border-b border-[#e5e7eb]">
                  <div className="flex justify-between">
                    <div className="h-4 w-20 rounded bg-[#eef0f3]" />
                    <div className="h-4 w-16 rounded bg-[#eef0f3]" />
                  </div>
                  <div className="flex justify-between">
                    <div className="h-4 w-24 rounded bg-[#eef0f3]" />
                    <div className="h-4 w-16 rounded bg-[#dff2e6]" />
                  </div>
                  <div className="flex justify-between pt-2">
                    <div className="h-5 w-14 rounded bg-[#e5e7eb]" />
                    <div className="h-7 w-20 rounded bg-[#e5e7eb]" />
                  </div>
                </div>
                <div className="mt-5 h-12 w-full rounded-xl bg-[#b7e1c6]" />
                <div className="mt-4 h-3.5 w-3/4 mx-auto rounded bg-[#eef0f3]" />
              </div>
            </div>
          </div>
        )}

        {/* Highlights skeleton */}
        {!isMember && (
          <div className="animate-pulse mb-12 sm:mb-14">
            <div className="h-7 w-52 rounded-lg bg-[#e5e7eb] mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-white border border-[#e5e7eb] p-5 space-y-2.5"
                >
                  <div className="h-5 w-3/4 rounded bg-[#e5e7eb]" />
                  <div className="h-3.5 w-full rounded bg-[#eef0f3]" />
                  <div className="h-3.5 w-5/6 rounded bg-[#eef0f3]" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Benefits table skeleton */}
        <div className="animate-pulse">
          <div className="h-8 w-60 rounded-lg bg-[#e5e7eb] mb-4" />
          <div className="rounded-2xl overflow-hidden border border-[#e5e7eb] bg-white">
            <div className="h-11 bg-[#eaf6ee]" />
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="grid grid-cols-12 items-center px-4 py-3.5 sm:px-6 border-t border-[#e5e7eb]"
              >
                <div className="col-span-6 sm:col-span-8">
                  <div className="h-4 w-48 rounded bg-[#eef0f3]" />
                </div>
                <div className="col-span-3 sm:col-span-2 flex justify-center">
                  <div className="h-4 w-4 rounded bg-[#eef0f3]" />
                </div>
                <div className="col-span-3 sm:col-span-2 flex justify-center">
                  <div className="h-4 w-4 rounded bg-[#dff2e6]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
