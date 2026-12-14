import { Banknote, CircleCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  FULFILLMENT_LABEL,
  PAYMENT_METHOD_LABEL,
  canConfirmCod,
  getOrderPayment,
} from "@/utils/orderStatus";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-sm text-base-content/55">{label}</dt>
      <dd className="min-w-0 text-right text-sm break-words">{children}</dd>
    </div>
  );
}

// Thẻ thanh toán: nơi duy nhất ghi nhận "đã thu tiền COD" bằng tay.
export function OrderPaymentCard({ order, onConfirmCod, busy }) {
  const awaiting = canConfirmCod(order);
  const paid = order.paymentStatus === "Success";

  return (
    <AdminCard title="Thanh toán" icon={Banknote}>
      <dl className="divide-y divide-base-content/10">
        <Row label="Phương thức">
          {PAYMENT_METHOD_LABEL[order.paymentMethod] ?? "—"}
        </Row>
        <Row label="Trạng thái">
          <Pill cfg={getOrderPayment(order)} />
        </Row>
        <Row label="Số tiền">
          <span className="font-semibold">{formatCurrency(order.totalAmount)}</span>
        </Row>
        {paid && <Row label="Thu lúc">{formatDateTime(order.paidAt) || "—"}</Row>}
      </dl>

      {awaiting && (
        <div className="mt-5 rounded-field border border-warning/30 bg-warning/5 p-4">
          <p className="text-sm text-base-content/75">
            Khách trả tiền mặt khi nhận hàng. Khi đã nhận đủ{" "}
            <b>{formatCurrency(order.totalAmount)}</b>, bấm nút dưới để ghi nhận và hoàn tất đơn.
          </p>
          <Button
            size="sm"
            className="mt-3"
            loading={busy}
            leftIcon={<CircleCheck size={16} />}
            onClick={onConfirmCod}
          >
            Xác nhận đã thu tiền COD
          </Button>
        </div>
      )}

      {paid && (
        <p className="mt-5 flex items-center gap-2 text-sm text-success">
          <CircleCheck size={16} /> Đã thu đủ tiền.
        </p>
      )}
    </AdminCard>
  );
}

// Thẻ người nhận + cách nhận hàng.
export function OrderRecipientCard({ order }) {
  const isDelivery = order.fulfillmentMethod === "Delivery";
  const address = [order.addressLine, order.ward, order.district, order.province]
    .filter(Boolean)
    .join(", ");

  return (
    <AdminCard title="Người nhận" icon={Truck}>
      <dl className="divide-y divide-base-content/10">
        <Row label="Họ tên">{order.recipientName}</Row>
        <Row label="Số điện thoại">
          <a href={`tel:${order.recipientPhone}`} className="hover:text-primary">
            {order.recipientPhone}
          </a>
        </Row>
        <Row label="Hình thức">{FULFILLMENT_LABEL[order.fulfillmentMethod] ?? "—"}</Row>
        {isDelivery && <Row label="Địa chỉ">{address || "—"}</Row>}
        {order.note && <Row label="Ghi chú">{order.note}</Row>}
        <Row label="Tài khoản đặt">
          {order.memberId ? (
            <Link to={`/admin/members/${order.memberId}`} className="hover:text-primary">
              {order.memberName ?? "Xem hội viên"}
            </Link>
          ) : (
            order.memberName ?? "—"
          )}
        </Row>
      </dl>
    </AdminCard>
  );
}
