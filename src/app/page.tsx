import FactScanStoreExperience from "@/components/store/FactScanStoreExperience";
import FeaturesSection from "@/components/features/FeaturesSection";
import RealScreensSection from "@/components/screens/RealScreensSection";
import ExplorePlayMeetSection from "@/components/explore/ExplorePlayMeetSection";
import WhatsAppSection from "@/components/whatsapp/WhatsAppSection";
import PersonalisedForYouSection from "@/components/personalised/PersonalisedForYouSection";
import DailyNutritionGuideSection from "@/components/nutrition/DailyNutritionGuideSection";
import TrustedMarqueeSection from "@/components/trusted/TrustedMarqueeSection";
import EndorsedSection from "@/components/endorsed/EndorsedSection";
import ProPlanSection from "@/components/pro/ProPlanSection";
import BuiltForPeopleSection from "@/components/independent/BuiltForPeopleSection";
import FaqSection from "@/components/faq/FaqSection";
import HealthMattersSection from "@/components/cta/HealthMattersSection";

export default function Home() {
  return (
    <main className="w-full bg-[var(--fs-bg-page)]">
      <FactScanStoreExperience />
      <FeaturesSection />
      <RealScreensSection />
      <ExplorePlayMeetSection />
      <WhatsAppSection />
      <PersonalisedForYouSection />
      <DailyNutritionGuideSection />
      <TrustedMarqueeSection />
      <EndorsedSection />
      <ProPlanSection />
      <BuiltForPeopleSection />
      <FaqSection />
      <HealthMattersSection />
    </main>
  );
}
