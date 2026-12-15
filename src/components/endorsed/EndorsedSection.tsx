export default function EndorsedSection() {
  return (
    <section
      id="endorsed"
      className="w-full bg-[#FCF7E6] px-4 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Section Header */}
        <div className="max-w-[720px]">
          <span className="inline-block rounded-full bg-[#E1F3E7] px-3.5 py-1.5 text-xs font-bold text-[#0A5C2B]">
            Validated by Experts
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">
            <span className="block">Endorsed for</span>
            <span className="block">public good.</span>
          </h2>

          <p className="fs-p-lead mt-[14px] text-[#4A5E52]">
            Leading professionals who believe in trust and awareness recommend
            FactsScan.
          </p>
        </div>

        {/* 2-Column Bento Grid */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-5 sm:mt-11 sm:gap-6 lg:grid-cols-[1.55fr_1fr]">
          {/* Left: Endorsement Quote Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EDE6D0] bg-white p-6 shadow-[0_1px_2px_rgba(10,92,43,0.04),0_14px_34px_rgba(20,38,27,0.06)] sm:rounded-[26px] sm:p-10">
            <div>
              {/* Double-quote mark */}
              <div
                className="select-none font-serif text-[36px] font-black leading-none text-[#00843A] sm:text-[44px]"
                aria-hidden="true"
              >
                &ldquo;
              </div>

              <blockquote className="mt-2 text-lg font-bold leading-[1.35] tracking-tight text-[#14261B] sm:text-[22px] lg:text-[26px]">
                With my background in public health and nutrition, I
                wholeheartedly recommend FactsScan to all consumers.
              </blockquote>
            </div>

            <div className="mt-6 sm:mt-8">
              {/* Author */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00A859] text-sm font-extrabold text-white shadow-2xs">
                  AJ
                </div>
                <div>
                  <div className="text-[15px] font-bold text-[#14261B]">
                    Archana Joshi
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#5A7063]">
                    Public Health &amp; Nutrition Consultant, Gujarat.
                    Co-founder, Deepak Foundation.
                  </div>
                </div>
              </div>

              {/* Action Link -> Opens PDF in new tab */}
              <a
                href="/data/Archna-Joshi-Testimonial.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center rounded-full border-[1.5px] border-[#00843A]/55 bg-white px-5 py-2.5 text-sm font-bold text-[#0A5C2B] transition hover:border-[#00843A] hover:bg-[#F5FCF7] sm:mt-6"
              >
                Read full endorsement
              </a>
            </div>
          </div>

          {/* Right: 2 Stacked Stat Cards */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:flex lg:flex-col">
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-[#EDE6D0] bg-white p-5 text-center shadow-[0_1px_2px_rgba(10,92,43,0.04),0_14px_34px_rgba(20,38,27,0.06)] sm:rounded-[26px] sm:p-8">
              <div className="text-3xl font-extrabold leading-none tracking-tight tabular-nums text-[#00843A] sm:text-[40px] lg:text-[46px]">
                15+
              </div>
              <div className="mt-2 text-xs font-medium text-[#5A7063] sm:mt-2.5 sm:text-[14.5px]">
                years of experience
              </div>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-[#EDE6D0] bg-white p-5 text-center shadow-[0_1px_2px_rgba(10,92,43,0.04),0_14px_34px_rgba(20,38,27,0.06)] sm:rounded-[26px] sm:p-8">
              <div className="text-3xl font-extrabold leading-none tracking-tight tabular-nums text-[#00843A] sm:text-[40px] lg:text-[46px]">
                1000+
              </div>
              <div className="mt-2 text-xs font-medium text-[#5A7063] sm:mt-2.5 sm:text-[14.5px]">
                lives impacted
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
