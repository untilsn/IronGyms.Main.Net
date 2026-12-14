// utils/fieldStyles.js
import { cn } from "@/utils/cn";

export const fieldBaseClass = cn(
  "w-full rounded-lg border bg-base-100 px-4 py-2.5 text-sm text-base-content",
  "placeholder:text-base-content/30 outline-none transition-colors focus:ring-2",
);

export const fieldNormalClass = cn(
  "border-base-content/15 hover:border-base-content/30",
  "focus:border-base-content/50 focus:ring-base-content/10",
);

export const fieldErrorClass =
  "border-error focus:border-error focus:ring-error/20";
