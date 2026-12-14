import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { getOrderPayment, PAYMENT_METHOD_LABEL } from "@/utils/orderStatus";

export function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-base-content/60">{label}</span>
      <span className="text-right font-semibold">{children}</span>
    </div>
  );
}

export default function OrderInfoCard({ order }) {
  return (
    <div className="space-y-3 rounded-box border border-base-content/10 p-5">
      <InfoRow label="Mã đơn hàng">{order.orderCode}</InfoRow>
      <InfoRow label="Ngày đặt">{formatDateTime(order.createdAt)}</InfoRow>
      <InfoRow label="Phương thức thanh toán">
        {PAYMENT_METHOD_LABEL[order.paymentMethod] ?? "—"}
      </InfoRow>
      <InfoRow label="Trạng thái thanh toán">
        {getOrderPayment(order).label}
      </InfoRow>

      <div className="flex items-center justify-between border-t border-base-content/10 pt-4">
        <span className="text-sm text-base-content/70">Tổng thanh toán</span>
        <span className="font-display text-xl font-black text-primary">
          {formatCurrency(order.totalAmount)}
        </span>
      </div>
    </div>
  );
}
