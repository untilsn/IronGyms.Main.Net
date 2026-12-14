import { cn } from "@/utils/cn";

export default function OptionCard({
  active,
  icon: Icon,
  title,
  desc,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full items-start gap-3 rounded-box border p-4 text-left transition-colors",
        active
          ? "border-primary bg-primary/5"
          : "border-base-content/10 hover:border-base-content/30",
      )}
    >
      <Icon
        size={18}
        className={cn(
          "mt-0.5 shrink-0",
          active ? "text-primary" : "text-base-content/40",
        )}
      />
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-base-content/50">{desc}</span>
      </span>
    </button>
  );
}
