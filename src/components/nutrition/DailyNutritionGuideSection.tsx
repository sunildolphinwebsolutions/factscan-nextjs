interface NutritionTarget {
  icon?: string;
  iconSrc?: string;
  label: string;
  value: string;
}

interface NutritionFeature {
  title: string;
  description: string;
}

const NUTRITION_TARGETS: NutritionTarget[] = [
  { icon: "⚡", label: "Energy", value: "2000 kcal" },
  { iconSrc: "/images/nutrition/protein.png", label: "Protein", value: "83 g" },
  { iconSrc: "/images/nutrition/carbs.png", label: "Carbs", value: "240 g" },
  { iconSrc: "/images/nutrition/sugar.png", label: "Sugar", value: "25 g" },
  { iconSrc: "/images/nutrition/fat.png", label: "Fat", value: "62 g" },
  { iconSrc: "/images/nutrition/saturated-fat.png", label: "Saturated fat", value: "16 g" },
  { iconSrc: "/images/nutrition/sodium.png", label: "Sodium", value: "1500 mg" },
  { iconSrc: "/images/nutrition/fibre.png", label: "Fibre", value: "30 g" },
];

const NUTRITION_FEATURES: NutritionFeature[] = [
  {
    title: "Custom Portion Calculator",
    description: "Nutrition for the exact portion you eat.",
  },
  {
    title: "Better Together Picks",
    description: "Combinations that work well together.",
  },
  {
    title: "Smart Grids",
    description: "Collections for every need and season.",
  },
  {
    title: "Nutrition Impact",
    description: "How each portion adds to your day.",
  },
  {
    title: "Your Portion Guide",
    description: "How much to eat, tailored to you.",
  },
  {
    title: "Food With Benefits",
    description: "Rich in protein, calcium, iron and more.",
  },
  {
    title: "Made For Your Health",
    description: "Picks filtered by your health priority.",
  },
  {
    title: "Daily Nutrition Guide",
    description: "Targets from your age, body and goals.",
  },
];

export default function DailyNutritionGuideSection() {
  return (
    <section
      id="daily-nutrition-guide"
      className="w-full bg-white px-4 pb-16 pt-2 sm:px-10 sm:pb-24 sm:pt-4 lg:px-16"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Section Heading */}
        <h2 className="fs-h2-sub text-[#0A5C2B]">
          <span className="block">Daily </span>
          <span className="block">Nutrition Guide</span>
        </h2>

        {/* 8 Daily Nutrition Target Cards */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3.5 md:grid-cols-4">
          {NUTRITION_TARGETS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E5ECE7] bg-white p-3 shadow-[0_6px_20px_rgba(10,92,43,0.05)] transition-shadow hover:shadow-[0_10px_26px_rgba(10,92,43,0.08)] sm:p-[14px]"
            >
              <div className="flex h-5 items-center text-[18px] leading-none sm:h-6 sm:text-[20px]" aria-hidden="true">
                {item.iconSrc ? (
                  <img
                    src={item.iconSrc}
                    alt=""
                    className="h-5 w-5 object-contain sm:h-6 sm:w-6"
                  />
                ) : (
                  item.icon
                )}
              </div>
              <div className="mt-2 text-[13px] font-medium leading-[1.5] text-[#4A5E52] sm:mt-2.5 sm:text-[14.17px] sm:leading-[1.6]">
                {item.label}
              </div>
              <div className="mt-0.5 text-[18px] font-extrabold leading-[1.3] tabular-nums text-[#14261B] sm:text-[20px]">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* 8 Mint Feature Cards */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-7 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-4">
          {NUTRITION_FEATURES.map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl border border-[#DCEFE2] bg-[#EAF8EF] p-3.5 transition-colors hover:bg-[#E2F5E9] sm:p-4"
            >
              <div className="text-[15.5px] font-bold leading-[1.3] text-[#0A5C2B] sm:text-[17px]">
                {feat.title}
              </div>
              <p className="fs-p-compact mt-[4px] text-[#4A5E52]">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

