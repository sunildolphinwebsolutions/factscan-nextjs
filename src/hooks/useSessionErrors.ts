"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  type ApiError,
  isForceLogoutError,
  normalizeApiError,
} from "@/lib/api";
import { notify } from "@/lib/notify";
import { clearExpiredSession } from "./useLogout";

/** Query `retry`: once, but never when the login has expired. */
export function retryUnlessExpired(failureCount: number, err: unknown) {
  return failureCount < 1 && !isForceLogoutError(normalizeApiError(err));
}

/** A restricted account is told why; anyone else can simply log in again. */
function getLogOutMessage({ responseData, message }: ApiError): string {
  const isRestricted =
    Boolean(responseData) &&
    typeof responseData === "object" &&
    (responseData as { SpamUserDetected?: unknown }).SpamUserDetected === true;
  return isRestricted
    ? message
    : "Your session has expired. Please log in again.";
}

/**
 * Error handling for calls that need the login: a 401 / `forceLogout` logs
 * the user out (the page then goes home).
 */
export function useSessionErrors() {
  const queryClient = useQueryClient();

  const logOut = useCallback(
    (error: ApiError) => {
      notify.error(getLogOutMessage(error), { id: "session-expired" });
      void clearExpiredSession(queryClient);
    },
    [queryClient]
  );

  /** For loading: `.catch(logOutIfExpired)`. Always rethrows. */
  const logOutIfExpired = useCallback(
    (err: unknown): never => {
      const error = normalizeApiError(err);
      if (isForceLogoutError(error)) logOut(error);
      throw error;
    },
    [logOut]
  );

  /** For saving: shows the error; on an expired session, logs out instead. */
  const handleError = useCallback(
    (err: unknown, id: string) => {
      const error = normalizeApiError(err);
      if (error.isCanceled) return;
      if (isForceLogoutError(error)) {
        logOut(error);
        return;
      }
      notify.error(error.message, { id });
    },
    [logOut]
  );

  return { logOutIfExpired, handleError };
}
