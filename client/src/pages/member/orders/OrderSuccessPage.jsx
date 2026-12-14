import { CheckCircle2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";
import { useMyOrder } from "@/hooks/useOrders";
import OrderInfoCard from "@/pages/member/orders/components/OrderInfoCard";
import OrderItemList from "@/pages/member/orders/components/OrderItemList";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useMyOrder(id);

  if (isLoading)
    return (
      <div className="wrapper py-24 text-center text-base-content/50">
        Đang tải...
      </div>
    );
  if (isError || !order) {
    return (
      <div className="wrapper py-24 text-center text-error">
        Không tìm thấy đơn hàng.
      </div>
    );
  }

  const paidOnline =
    order.paymentMethod === "PayPal" && order.paymentStatus === "Success";

  return (
    <div className="wrapper py-16 md:py-12">
      <div className="mx-auto w-full max-w-xl rounded-box border border-base-content/10 bg-base-100 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-success/15">
            <CheckCircle2 size={26} className="text-success" />
          </div>
          <h1 className="mb-2 font-display text-xl font-bold tracking-wide uppercase">
            {paidOnline ? "Thanh toán thành công!" : "Đặt hàng thành công!"}
          </h1>
          <p className="text-sm text-base-content/70">
            Cảm ơn bạn đã mua sắm tại IronGyms.
          </p>
          <p className="text-sm text-base-content/70">
            {paidOnline
              ? "Đơn hàng đã được thanh toán qua PayPal."
              : "Thông tin đơn hàng đã được ghi nhận."}
          </p>
        </div>

        <div className="mt-6">
          <OrderInfoCard order={order} />
        </div>

        <h2 className="mt-6 mb-4 text-sm font-semibold">
          Sản phẩm trong đơn hàng
        </h2>
        <OrderItemList items={order.items} />

        <div className="mt-6 flex flex-col gap-3">
          <Button to="/shop" fullWidth className="rounded-lg">
            Tiếp tục mua sắm
          </Button>
          <Link
            to={`/dashboard/orders/${order.id}`}
            className="inline-flex w-full items-center justify-center rounded-lg border border-base-content/15 px-4 py-3 text-sm font-semibold outline-none transition-colors hover:bg-base-200 focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Xem chi tiết đơn hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
