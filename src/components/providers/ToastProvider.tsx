"use client";

import { ToastContainer } from "react-toastify";

/** App-wide toast outlet. Trigger toasts with `notify` from `@/lib/notify`. */
export default function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      pauseOnHover
      limit={3}
      theme="light"
      toastClassName="rounded-xl! font-sans! text-sm!"
    />
  );
}
