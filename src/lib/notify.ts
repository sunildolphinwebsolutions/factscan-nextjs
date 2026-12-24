import { toast, type ToastOptions } from "react-toastify";

/**
 * Thin wrapper over react-toastify so toast styling/behaviour stays consistent
 * and the library can be swapped in one place. Pass `id` to avoid stacking the
 * same message twice (e.g. on double clicks).
 */
type NotifyOptions = Pick<ToastOptions, "autoClose"> & { id?: string };

function withId({ id, ...rest }: NotifyOptions = {}): ToastOptions {
  return id ? { ...rest, toastId: id } : rest;
}

export const notify = {
  success: (message: string, options?: NotifyOptions) =>
    toast.success(message, withId(options)),
  error: (message: string, options?: NotifyOptions) =>
    toast.error(message, withId(options)),
  info: (message: string, options?: NotifyOptions) =>
    toast.info(message, withId(options)),
  warning: (message: string, options?: NotifyOptions) =>
    toast.warning(message, withId(options)),
};
