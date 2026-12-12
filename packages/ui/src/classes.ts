import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const merge = extendTailwindMerge({
  extend: { theme: { radius: ["control", "menu", "panel"] } },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
