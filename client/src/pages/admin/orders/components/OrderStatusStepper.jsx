import { Check, XCircle } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/formatDateTime";

const STEPS = [
  { key: "Pending", label: "Chờ xác nhận" },
  { key: "Confirmed", label: "Đã xác nhận" },
  { key: "Ready", label: "Sẵn sàng" },
  { key: "Completed", label: "Hoàn tất" },
];

// Tiến trình đơn: 4 bước nối nhau; đơn huỷ thay bằng một dải thông báo (không còn "bước tiếp").
export default function OrderStatusStepper({ status, updatedAt }) {
  if (status === "Cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-box border border-error/30 bg-error/5 px-5 py-4 text-error">
        <XCircle size={20} className="shrink-0" />
        <div className="text-sm">
          <p className="font-semibold">Đơn hàng đã bị huỷ</p>
          <p className="text-error/80">
            Sản phẩm đã được hoàn lại kho
            {updatedAt ? ` · ${formatDateTime(updatedAt)}` : ""}.
          </p>
        </div>
      </div>
    );
  }

  const current = STEPS.findIndex((s) => s.key === status);

  return (
    <ol className="flex items-start rounded-box border border-base-content/10 bg-base-200 px-4 py-5 sm:px-6">
      {STEPS.map((step, i) => {
        const done = i < current || status === "Completed";
        const active = i === current && status !== "Completed";
        return (
          <li key={step.key} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2",
                  i <= current || status === "Completed" ? "bg-primary" : "bg-base-content/15",
                )}
              />
            )}
            <span
              className={cn(
                "relative flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold",
                done && "border-primary bg-primary text-primary-content",
                active && "border-primary bg-base-100 text-primary",
                !done && !active && "border-base-content/20 bg-base-100 text-base-content/40",
              )}
              aria-current={active ? "step" : undefined}
            >
              {done ? <Check size={16} /> : i + 1}
            </span>
            <span
              className={cn(
                "mt-2 text-xs sm:text-sm",
                done || active ? "font-medium text-base-content" : "text-base-content/40",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
