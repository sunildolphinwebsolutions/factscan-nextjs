"use client";

import { useEffect } from "react";

/** Asks the browser to confirm before closing/refreshing the tab while `active`. */
export function usePreventUnload(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [active]);
}
