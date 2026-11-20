"use client";

import { toast } from "gooey-toast";
import type { ToastOptions } from "gooey-toast";

const baseOptions: Partial<ToastOptions> = {
  fill: "#242422",
  roundness: 8,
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
      ...baseOptions,
      title: labels.success,
      description: labels.successDescription,
    },
    error: { ...baseOptions, title: labels.error },
  });
}

export { toast };
