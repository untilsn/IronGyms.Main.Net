import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";
import {
  fieldBaseClass,
  fieldErrorClass,
  fieldNormalClass,
} from "@/utils/fieldStyles";

// <select> gốc nhưng bỏ mũi tên mặc định của trình duyệt (hay bị sát mép và lệch tâm)
// và thay bằng icon chevron căn giữa theo chiều dọc, cách mép phải đều với mép trái chữ.
// Dùng như <select> thường: value, onChange, aria-label, children là các <option>.
// `className` áp lên khung ngoài (vd "ml-auto"); `selectClassName` áp lên chính ô chọn.
export default function NativeSelect({
  className,
  selectClassName,
  error,
  children,
  ...props
}) {
  return (
    <div className={cn("relative inline-flex", className)}>
      <select
        {...props}
        className={cn(
          fieldBaseClass,
          error ? fieldErrorClass : fieldNormalClass,
          "cursor-pointer appearance-none pr-10 disabled:cursor-not-allowed disabled:opacity-50",
          selectClassName,
        )}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-base-content/40"
      />
    </div>
  );
}
