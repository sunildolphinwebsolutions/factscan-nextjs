"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback } from "react";
import { normalizeApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cancelSubscription } from "@/services/subscription.service";
import type { SubscriptionStatus } from "@/types/subscription";

interface UseCancelSubscriptionOptions {
  onCancelled?: (status: SubscriptionStatus) => void;
}

/** Stops auto-renewal of the website (Razorpay) subscription. */
export function useCancelSubscription({
  onCancelled,
}: UseCancelSubscriptionOptions = {}) {
  const mutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: (status) => {
      notify.success(`Auto-renew off. Pro until ${status.expiryDate}.`);
      onCancelled?.(status);
    },
    onError: (err) => {
      notify.error(normalizeApiError(err).message, { id: "cancel-error" });
    },
  });

  const { mutate } = mutation;
  const cancel = useCallback(
    (onSettled?: () => void) => mutate(undefined, { onSettled }),
    [mutate]
  );

  return {
    cancel,
    isCancelling: mutation.isPending,
  };
}
