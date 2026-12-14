import { cn } from "@/utils/cn";

export default function StatusBadge({ config, fallback = "—", className }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        config?.className ?? "bg-base-300 text-base-content/60",
        className,
      )}
    >
      {config?.label ?? fallback}
    </span>
  );
}
