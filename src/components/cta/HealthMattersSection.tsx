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
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="/get-app"
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#0B0F0D] px-4 py-2.5 text-white shadow-sm transition hover:bg-[#1E2522]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 shrink-0"
                aria-hidden="true"
              >
                <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
              </svg>
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] text-white/75">
                  Download on the
                </span>
                <span className="text-sm font-semibold">App Store</span>
              </span>
            </a>

            <a
              href="/get-app"
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#0B0F0D] px-4 py-2.5 text-white shadow-sm transition hover:bg-[#1E2522]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#00D2FF"
                  d="M3.6 1.8c-.3.3-.5.8-.5 1.4v17.6c0 .6.2 1.1.5 1.4l.1.1 9.9-9.9v-.2L3.7 1.7l-.1.1z"
                />
                <path
                  fill="#00E676"
                  d="M16.9 15.6l-3.3-3.3v-.2l3.3-3.3.1.1 3.9 2.2c1.1.6 1.1 1.7 0 2.3l-3.9 2.2-.1 0z"
                />
                <path
                  fill="#FF3D00"
                  d="M17 15.5l-3.4-3.4-9.9 9.9c.4.4 1 .4 1.7 0l11.6-6.5z"
                />
                <path
                  fill="#FFC400"
                  d="M17 8.5L5.4 2C4.7 1.6 4.1 1.6 3.7 2l9.9 9.9 3.4-3.4z"
                />
              </svg>
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] text-white/75">Get it on</span>
                <span className="text-sm font-semibold">Google Play</span>
              </span>
            </a>
          </div>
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
