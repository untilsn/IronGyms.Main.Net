import { cn } from "@/utils/cn";

// Class phải viết đủ chuỗi để Tailwind quét được, không ghép động kiểu `bg-${tone}`.
const TONE_RULE = {
  primary: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
};

// Ô số liệu: vạch màu bên trái thay cho biểu tượng tròn, số dùng chữ số đều nhau (tabular-nums)
// để các ô cạnh nhau thẳng hàng khi dữ liệu thật về.
export default function AdminStatTile({
  label,
  value = "—",
  hint,
  tone = "primary",
  className,
  valueClassName,
}) {
  return (
    <div
      className={cn(
        "relative rounded-box border border-base-content/10 bg-base-200 py-4 pr-4 pl-5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-3 left-0 w-0.5 rounded-full",
          TONE_RULE[tone],
        )}
      />
      <p className="text-[11px] font-bold tracking-widest text-base-content/50 uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 font-display text-3xl font-bold tabular-nums",
          valueClassName,
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-base-content/40">{hint}</p>}
    </div>
  );
}
