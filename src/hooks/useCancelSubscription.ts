"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { queryKeys } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cancelSubscription } from "@/services/subscription.service";
import { useSessionErrors } from "./useSessionErrors";

/** Stops auto-renewal of the website (Razorpay) subscription. */
export function useCancelSubscription() {
  const queryClient = useQueryClient();
  const { handleError } = useSessionErrors();

  const mutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: (status) => {
      notify.success(`Auto-renew off. Pro until ${status.expiryDate}.`);
    },
    onError: (err) => handleError(err, "cancel-error"),
    // Also after an error: it may already be cancelled. Returned, so the
    // request counts as pending until the page shows the new state.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.subscription.all }),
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
