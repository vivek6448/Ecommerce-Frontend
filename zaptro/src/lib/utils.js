import { clsx } from "clsx";

// Plain class joiner. tailwind-merge (~8 KB gz) was dropped: nothing in the
// app passes conflicting Tailwind classes that would need merging. If that
// changes, wrap this in twMerge() again.
export function cn(...inputs) {
  return clsx(inputs);
}
