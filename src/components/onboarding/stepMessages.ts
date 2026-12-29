import type { AuthSideMessage } from "@/components/auth/AuthSplitLayout";
import type { OnboardingStep } from "@/lib/onboarding/steps";

/** Why each question is asked. Keep it to what the profile is really used for. */
export const STEP_MESSAGES: Record<OnboardingStep, AuthSideMessage> = {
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
