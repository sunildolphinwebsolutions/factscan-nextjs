"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bone, SkeletonStatus } from "@/components/personalisation/Skeleton";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useSubscriptionHistory } from "@/hooks/useSubscriptionHistory";
import { ROUTES } from "@/lib/routes";
import type { SubscriptionHistory } from "@/types/subscription";
import CurrentPlanCard from "./CurrentPlanCard";
import PaymentYearSection from "./PaymentYearSection";

/** "My subscription": the current plan and the payments of each year. */
export default function MySubscriptionPageClient() {
  const router = useRouter();
  const session = useAuthSession();
  const { history, error, isFetching, retry } = useSubscriptionHistory();
  const isLoggedOut = session.isLoaded && !session.isAuthenticated;

  // Logged out here or in another tab, or the token expired.
  useEffect(() => {
    if (isLoggedOut) router.replace(ROUTES.home);
  }, [isLoggedOut, router]);

  let content = <HistorySkeleton />;
  if (session.isError && !session.isLoaded) {
    content = (
      <LoadError
        message="We couldn't load your account. Please try again."
        onRetry={() => void session.retry()}
      />
    );
  } else if (history) {
    content = <HistoryContent history={history} />;
  } else if (error && !isFetching) {
    content = <LoadError message={error} onRetry={() => void retry()} />;
  }

  return (
    <div className="mx-auto w-full max-w-[920px] px-5 pt-7 pb-16 sm:pt-9">
      <h1 className="mb-5 text-[24px] leading-tight font-extrabold tracking-tight sm:text-[30px]">
        My subscription
      </h1>
      {content}
    </div>
  );
}

function HistoryContent({ history }: { history: SubscriptionHistory }) {
  const years = history.payment_history;
  return (
    <>
      <CurrentPlanCard current={history.current_plan} />
      <h2 className="mt-[38px] mb-3.5 text-[20px] leading-7 font-extrabold">
        Payment history
      </h2>
      {years.length === 0 ? (
        <p className="rounded-[18px] border-[1.5px] border-[#E3E9E5] px-[22px] py-8 text-center text-[14.5px] font-medium text-[#4B5A51]">
          No payments yet. Your payments will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-3.5">
          {years.map((group, index) => (
            <PaymentYearSection
              key={group.year}
              group={group}
              defaultOpen={index === 0}
            />
          ))}
        </div>
      )}
    </>
  );
}

function HistorySkeleton() {
  return (
    <>
      <SkeletonStatus />
      <Bone className="h-[178px] w-full rounded-[18px]" />
      <Bone className="mt-[38px] mb-3.5 h-7 w-44 rounded-md" />
      <Bone className="h-[420px] w-full rounded-[18px]" />
    </>
  );
}

function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
      <p role="alert" className="text-[14px] font-semibold text-[#B91C1C]">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-[10px] border border-fs-app-green px-4 py-2 text-[13.5px] font-bold text-[#007A37] transition hover:bg-fs-app-mint"
      >
        Try again
      </button>
    </div>
  );
}
