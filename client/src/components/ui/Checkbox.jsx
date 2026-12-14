import { Check, Minus } from "lucide-react";
import { useEffect, useRef } from "react";

import { cn } from "@/utils/cn";

export default function Checkbox({
  checked = false,
  indeterminate = false,
  disabled = false,
  className,
  ...rest
}) {
  const ref = useRef(null);

  // `indeterminate` chỉ đặt được qua DOM property, không có attribute.
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !checked && indeterminate;
  }, [checked, indeterminate]);

  const showMinus = indeterminate && !checked;
  const active = checked || showMinus;

  return (
    <span
      className={cn(
        "relative inline-flex size-4.5 shrink-0 items-center justify-center",
        className,
      )}
    >
      {/* Input thật phủ kín vùng bấm, trong suốt: giữ nguyên bàn phím và screen reader. */}
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        {...rest}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none flex size-full items-center justify-center rounded-md border-2 transition-all duration-150",
          "peer-hover:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-active:scale-90 peer-disabled:opacity-50",
          active
            ? "border-primary bg-primary text-primary-content"
            : "border-base-content/30 bg-base-100",
        )}
      >
        {showMinus ? (
          <Minus size={14} strokeWidth={3} />
        ) : checked ? (
          <Check size={14} strokeWidth={3} />
        ) : null}
      </span>
    </span>
  );
}
