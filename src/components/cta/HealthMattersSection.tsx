import StoreBadges from "@/components/common/StoreBadges";

export default function HealthMattersSection() {
  return (
    <section
      id="download"
      className="w-full bg-gradient-to-br from-white via-[#F7FCF9] to-[#E5F6EB] px-4 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        {/* Left Column */}
        <div>
          <h2 className="fs-h2-display text-[#0A5C2B]">
            <span className="block">Your Health</span>
            <span className="block">Matters.</span>
            <span className="block text-[#00843A]">So</span>
            <span className="block text-[#00843A]">Does</span>
            <span className="block text-[#00843A]">What</span>
            <span className="block text-[#00843A]">You</span>
            <span className="block text-[#00843A]">Eat!</span>
          </h2>

          <p className="fs-p-lead mt-4 max-w-[40ch] text-[#4A5E52] sm:mt-5">
            Take a closer look at what&apos;s inside your food. Make every food
            choice more informed with FactsScan.
          </p>

          {/* Store Badges */}
          <StoreBadges
            appStoreUrl="/get-app"
            googlePlayUrl="/get-app"
            className="mt-6"
            badgeClassName="h-11 sm:h-12"
          />
        </div>

        {/* Right Column: Exact Uploaded Mascot & Phone Image */}
        <div className="flex justify-center">
          <img
            src="/health-matters-mascot.png"
            alt="FactsScan lemon mascot wearing glasses beside the FactsScan mobile app"
            className="w-full max-w-[300px] object-contain sm:max-w-[420px] lg:max-w-[540px]"
          />
        </div>
      </div>
    </section>
  );
}
