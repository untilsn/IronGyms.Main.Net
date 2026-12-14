import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";

const VARIANT_CLASS = {
  outline:
    "border border-base-content/15 text-base-content/70 hover:border-primary hover:text-primary",
  ghost:
    "border border-transparent text-base-content/60 hover:bg-base-300 hover:text-base-content",
};

export default function CarouselArrowButton({
  direction = "prev",
  variant = "outline",
  className,
  ...props
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Mục trước" : "Mục tiếp theo"}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-40",
        VARIANT_CLASS[variant],
        className,
      )}
      {...props}
    >
      <Icon size={16} />
    </button>
  );
}
