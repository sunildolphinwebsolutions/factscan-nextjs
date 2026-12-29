import type { OnboardingStep } from "@/lib/onboarding/steps";

/** Why each question is asked. Keep it to what the profile is really used for. */
const STEP_MESSAGES: Record<OnboardingStep, { title: string; text: string }> = {
  name: {
    title: "Food facts that fit you",
    text: "Answer a few quick questions and we'll personalise FactsScan around your body, diet and health.",
  },
  gender: {
    title: "Every body is different",
    text: "Nutrition needs differ from person to person. This is where your daily numbers start.",
  },
  age: {
    title: "Your needs change with age",
    text: "Your age helps us set daily nutrition values that suit your stage of life.",
  },
  height: {
    title: "Numbers made for your body",
    text: "Your height is one part of working out how much nutrition you need each day.",
  },
  weight: {
    title: "Portions that make sense",
    text: "Together with your height, your weight helps us estimate daily needs and suitable portion sizes.",
  },
  activity: {
    title: "Fuel for how you move",
    text: "The more active you are, the more energy you need. We adjust your daily needs to match.",
  },
  "health-priority": {
    title: "Focus on what matters to you",
    text: "Your health priority shapes your food warnings, tips and product recommendations.",
  },
  diet: {
    title: "Food you actually eat",
    text: "We'll recommend products that match the way you eat.",
  },
  allergies: {
    title: "Know before you eat",
    text: "Choose your allergens and we'll let you know when a product contains one of them.",
  },
  state: {
    title: "Closer to home",
    text: "Your state helps us recommend products from your region.",
  },
  complete: {
    title: "You're all set!",
    text: "Your daily nutrition is ready. Time to see beyond the label.",
  },
};

/** Left half of the onboarding page. Desktop only; phones show just the step. */
export default function OnboardingSidePanel({ step }: { step: OnboardingStep }) {
  const { title, text } = STEP_MESSAGES[step];

  return (
    <aside className="relative hidden overflow-hidden bg-[#E9F8EE] lg:flex lg:flex-col lg:p-10 xl:p-14">
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#D3F1DD]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 -bottom-40 h-[460px] w-[460px] rounded-full bg-[#D3F1DD]"
      />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/factsscan-logo.png"
        alt="FactsScan"
        width={187}
        height={56}
        className="relative h-14 w-auto self-start"
      />

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascot-lemon.png"
          alt=""
          width={420}
          height={385}
          className="h-auto max-h-[46dvh] w-full max-w-[340px] object-contain"
        />
        {/* Fixed height, so the mascot does not move between steps. */}
        <div className="mt-6 min-h-[150px] max-w-[420px]">
          <p className="text-balance text-[30px] leading-[1.15] font-extrabold tracking-tight text-[#0A3D20] xl:text-[36px]">
            {title}
          </p>
          <p className="mt-3 text-pretty text-[16px] leading-[1.5] font-medium text-[#2F5540] xl:text-[17px]">
            {text}
          </p>
        </div>
      </div>
    </aside>
  );
}
