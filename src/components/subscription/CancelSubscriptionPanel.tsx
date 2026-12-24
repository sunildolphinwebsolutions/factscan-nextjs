"use client";

import { useCallback, useState } from "react";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useCancelSubscription } from "@/hooks/useCancelSubscription";
import type { SubscriptionStatus } from "@/types/subscription";

interface CancelSubscriptionPanelProps {
  /** Known expiry (from this session's verify/cancel), shown in the confirm text. */
  expiryDate?: string | null;
  onCancelled: (status: SubscriptionStatus) => void;
}

/**
 * TEMPORARY (see AGENTS.md): lives on the plans page only because there is no
 * account page / subscription status API yet. Move to "My subscription" later.
 */
export default function CancelSubscriptionPanel({
  expiryDate,
  onCancelled,
}: CancelSubscriptionPanelProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { cancel, isCancelling } = useCancelSubscription({ onCancelled });

  const handleConfirm = useCallback(() => {
    cancel(() => setIsConfirmOpen(false));
  }, [cancel]);

  return (
    <section
      aria-labelledby="manage-subscription-heading"
      className="mb-12 rounded-2xl border border-dashed border-[#d1d5db] bg-white px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div>
        <h2
          id="manage-subscription-heading"
          className="text-sm font-bold text-[#111827]"
        >
          Manage website subscription
        </h2>
        <p className="mt-0.5 text-xs text-[#6b7280]">
          Turn off auto-renewal. App Store / Play Store subscriptions are managed in the store.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setIsConfirmOpen(true)}
        disabled={isCancelling}
        className="mt-3 sm:mt-0 shrink-0 cursor-pointer rounded-xl border border-[#fecaca] px-4 py-2 text-sm font-bold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel subscription
      </button>

      <ConfirmDialog
        open={isConfirmOpen}
        tone="danger"
        title="Cancel auto-renewal?"
        description={
          expiryDate
            ? `You keep Pro until ${expiryDate}.`
            : "You keep Pro until the end of your current billing period."
        }
        confirmLabel="Cancel auto-renewal"
        cancelLabel="Keep subscription"
        isConfirming={isCancelling}
        onConfirm={handleConfirm}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </section>
  );
}
