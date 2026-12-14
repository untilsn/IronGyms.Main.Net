import { ArrowLeft, Banknote, CreditCard, ReceiptText } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";
import { useCancelOrder, useMyOrder } from "@/hooks/useOrders";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  getOrderPayment,
  getOrderStatus,
  getPaymentStatus,
  PAYMENT_METHOD_LABEL,
} from "@/utils/orderStatus";

import { InfoRow } from "./components/OrderInfoCard";
import OrderItemList from "./components/OrderItemList";
import PayPalPayNowCard from "./components/PayPalPayNowCard";
import { useConfirm } from "@/hooks/useConfirm";

const cardClass = "rounded-box border border-base-content/10 p-5";
const titleClass =
  "mb-4 font-display text-sm font-bold tracking-widest text-primary uppercase";

const PAYMENT_METHOD_ICON = { Cod: Banknote, PayPal: CreditCard };

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useMyOrder(id);
  const cancelOrder = useCancelOrder();
  const confirm = useConfirm();

  if (isLoading)
    return (
      <div className="py-16 text-center text-base-content/50">Đang tải...</div>
    );

  if (isError || !order)
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-error">Không tìm thấy đơn hàng.</p>
        <Link
          to="/dashboard/orders"
          className="text-sm text-primary hover:underline"
        >
          ← Về đơn hàng của tôi
        </Link>
      </div>
    );

  // Đặt SAU các return sớm, khi chắc chắn order đã có dữ liệu.
  const orderStatus = getOrderStatus(order.status);
  const orderPayment = getOrderPayment(order);
  const MethodIcon = PAYMENT_METHOD_ICON[order.paymentMethod] ?? CreditCard;
  const isDelivery = order.fulfillmentMethod === "Delivery";
  const isCancelled = order.status === "Cancelled";
  const awaitingPayPal =
    order.paymentMethod === "PayPal" &&
    order.paymentStatus === "Pending" &&
    order.status === "Pending";
  const address = [
    order.addressLine,
    order.ward,
    order.district,
    order.province,
  ]
    .filter(Boolean)
    .join(", ");

  const handleCancel = async () => {
    const ok = await confirm({
      title: "Huỷ đơn hàng?",
      description: `Đơn ${order.orderCode} sẽ bị huỷ và sản phẩm được hoàn lại kho. Bạn không thể hoàn tác.`,
      confirmText: "Huỷ đơn hàng",
      cancelText: "Giữ đơn hàng",
      variant: "danger",
    });
    if (ok) cancelOrder.mutate(order.id);
  };

  return (
    <section className="space-y-6">
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Đơn hàng của tôi
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight uppercase">
              {order.orderCode}
            </h1>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium",
                orderStatus.className,
              )}
            >
              {orderStatus.label}
            </span>
          </div>

          {/* Phương thức + trạng thái thanh toán ngay dưới mã đơn */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-base-content/70">
            <MethodIcon size={16} className="text-base-content/50" />
            <span>{PAYMENT_METHOD_LABEL[order.paymentMethod] ?? "—"}</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                orderPayment.className,
              )}
            >
              {orderPayment.label}
            </span>
          </div>
        </div>

        {/* Trang "Đặt hàng thành công" chỉ có ý nghĩa với đơn chưa huỷ */}
        {!isCancelled && (
          <Button
            to={`/orders/${order.id}/success`}
            variant="outline"
            size="sm"
            fullWidth={false}
            className="rounded-lg"
            leftIcon={<ReceiptText size={16} />}
          >
            Xem trang đặt hàng thành công
          </Button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={cn(cardClass, "space-y-3")}>
          <h2 className={titleClass}>Thông tin đơn hàng</h2>
          <InfoRow label="Ngày đặt">{formatDateTime(order.createdAt)}</InfoRow>
          <InfoRow label="Phương thức thanh toán">
            {PAYMENT_METHOD_LABEL[order.paymentMethod] ?? "—"}
          </InfoRow>
          <InfoRow label="Trạng thái thanh toán">
            {isCancelled
              ? "Đã huỷ"
              : getPaymentStatus(order.paymentStatus).label}
          </InfoRow>
          {order.updatedAt && (
            <InfoRow label="Cập nhật lần cuối">
              {formatDateTime(order.updatedAt)}
            </InfoRow>
          )}
        </div>

        <div className={cn(cardClass, "space-y-3")}>
          <h2 className={titleClass}>Nhận hàng</h2>
          <InfoRow label="Hình thức">
            {isDelivery ? "Giao tận nơi" : "Nhận tại quầy"}
          </InfoRow>
          <InfoRow label="Người nhận">{order.recipientName}</InfoRow>
          <InfoRow label="Số điện thoại">{order.recipientPhone}</InfoRow>
          {isDelivery && <InfoRow label="Địa chỉ">{address}</InfoRow>}
          {order.note && <InfoRow label="Ghi chú">{order.note}</InfoRow>}
        </div>
      </div>

      <div className={cardClass}>
        <h2 className={titleClass}>Sản phẩm</h2>
        <OrderItemList items={order.items} />

        <div className="mt-5 flex items-center justify-between border-t border-base-content/10 pt-4">
          <span className="text-sm text-base-content/70">Tổng thanh toán</span>
          <span className="font-display text-2xl font-black text-primary">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>

      {awaitingPayPal && <PayPalPayNowCard order={order} />}

      {order.status === "Pending" && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            className="text-error hover:bg-error/10"
            loading={cancelOrder.isPending}
            onClick={handleCancel}
          >
            Huỷ đơn hàng
          </Button>
        </div>
      )}
    </section>
  );
}
