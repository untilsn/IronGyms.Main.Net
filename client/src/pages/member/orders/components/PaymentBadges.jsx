import { cn } from "@/utils/cn";
import { getOrderStatus, getPaymentStatus } from "@/utils/orderStatus";

export function PaymentStatusBadge({ status }) {
  const cfg = getPaymentStatus(status);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        cfg.className,
      )}
    >
      {cfg.label}
    </span>
  );
}

export function OrderStatusText({ status }) {
  return (
    <span className="text-xs text-base-content/60">
      Đơn hàng: {getOrderStatus(status).label}
    </span>
  );
}
