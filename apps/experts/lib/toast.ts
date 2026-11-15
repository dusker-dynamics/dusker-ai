"use client";

/**
 * gooey-toast wrapper — the only place the app calls toast APIs.
 * Styled to the Dusker design system (charcoal fill, Geist, 8px-ish radius).
 */
import { toast } from "gooey-toast";
import type { ToastOptions } from "gooey-toast";

const baseOptions: Partial<ToastOptions> = {
  fill: "#242422",
  roundness: 12,
  duration: 5000,
  timeoutIndicator: true,
  styles: {
    title: "text-[13px] font-medium text-white",
    description: "text-[13px] text-white/70",
  },
};

export function toastSuccess(title: string, description?: string) {
  toast.success({ ...baseOptions, title, description });
}

export function toastError(title: string, description?: string) {
  toast.error({ ...baseOptions, title, description });
}

export function toastInfo(title: string, description?: string) {
  toast.info({ ...baseOptions, title, description });
}

/** Wraps a server action / async call with pending + outcome toasts. */
export function toastPromise<T>(
  operation: Promise<T> | (() => Promise<T>),
  labels: {
    loading: string;
    success: string;
    error: string;
    successDescription?: string;
  },
): Promise<T> {
  return toast.promise(operation, {
    loading: { title: labels.loading },
    success: {
      title: labels.success,
      description: labels.successDescription,
      fill: "#242422",
      roundness: 12,
      styles: baseOptions.styles,
    },
    error: {
      title: labels.error,
      fill: "#242422",
      roundness: 12,
      styles: baseOptions.styles,
    },
  });
}

export { toast };
