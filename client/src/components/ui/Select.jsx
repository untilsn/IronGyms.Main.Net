import { useId } from "react";
import { Dropdown } from "primereact/dropdown";
import { cn } from "@/utils/cn";
import {
  fieldBaseClass,
  fieldNormalClass,
  fieldErrorClass,
} from "@/utils/fieldStyles";

function buildPt(hasError) {
  const labelPt = {
    className:
      "!block !h-full !truncate !py-0 !pr-2 !pl-4 !text-sm !leading-10",
  };

  return {
    root: {
      className: cn(
        fieldBaseClass,
        hasError ? fieldErrorClass : fieldNormalClass,
        "flex h-[42px] items-center p-0 focus-within:ring-2",
        hasError
          ? "focus-within:border-error focus-within:ring-error/20"
          : "focus-within:border-base-content/50 focus-within:ring-base-content/10",
      ),
    },
    // Phần chữ hiển thị tên slot là "input" hoặc "label" tuỳ bản PrimeReact, khai báo cả hai,
    // slot không tồn tại sẽ bị bỏ qua.
    input: labelPt,
    label: labelPt,
    trigger: {
      className:
        "flex h-full w-10 shrink-0 items-center justify-center text-base-content/40",
    },
    panel: {
      className:
        "mt-2 overflow-hidden rounded-lg border border-base-content/10 bg-base-200 shadow-xl",
    },
    header: { className: "border-b border-base-content/10 p-2" },
    filterInput: {
      className: cn(fieldBaseClass, fieldNormalClass, "py-2 text-xs"),
    },
    item: ({ context }) => ({
      className: cn(
        "cursor-pointer px-3.5 py-2.5 text-sm transition-colors",
        context.selected
          ? "bg-primary/10 font-medium text-primary"
          : "text-base-content hover:bg-base-300",
      ),
    }),
    emptyMessage: { className: "px-3.5 py-3 text-sm text-base-content/50" },
  };
}

export default function Select({
  label,
  labelClassName = "mb-1.5 block text-sm text-base-content/80",
  error,
  className,
  ...dropdownProps
}) {
  const id = useId();

  return (
    <div className={className}>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <Dropdown inputId={id} pt={buildPt(Boolean(error))} {...dropdownProps} />
      {error && (
        <p role="alert" className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
