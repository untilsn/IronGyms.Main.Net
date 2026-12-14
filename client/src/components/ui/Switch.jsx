import { cn } from "@/utils/cn";

// Công tắc bật/tắt. Dùng role="switch" để trình đọc màn hình hiểu đây là toggle chứ không phải checkbox.
export default function Switch({
  checked,
  onChange,
  disabled = false,
  label,
  className,
  ...rest
}) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 text-sm", className)}>
      {label && <span className="text-base-content/70">{label}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60",
          checked ? "bg-primary" : "bg-base-300",
        )}
        {...rest}
      >
        <span
          className={cn(
            "inline-block size-[18px] rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[23px]" : "translate-x-[3px]",
          )}
        />
      </button>
    </div>
  );
}
