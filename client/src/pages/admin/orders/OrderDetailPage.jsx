import { ArrowLeft, Banknote, Check, XCircle } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import { useAdminOrder } from "@/hooks/admin/useAdminOrders";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  getNextAction,
  getOrderPayment,
  getOrderStatus,
  isOrderActive,
} from "@/utils/orderStatus";

import OrderItemsCard from "./components/OrderItemsCard";
import OrderStatusStepper from "./components/OrderStatusStepper";
import { OrderPaymentCard, OrderRecipientCard } from "./components/OrderSideCards";
import { useOrderActions } from "./useOrderActions";

function PageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-box bg-base-200" />
        <div className="h-72 animate-pulse rounded-box bg-base-200" />
      </div>
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-box bg-base-200" />
        <div className="h-56 animate-pulse rounded-box bg-base-200" />
      </div>
    </div>
  );
}

function OrderDetailContent({ id }) {
  const location = useLocation();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/orders";
  const { data: order, isLoading, isError, refetch } = useAdminOrder(id);
  const actions = useOrderActions();

  const topBar = (right) => (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-base-content/60 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} /> Đơn hàng
        </Link>
        <span className="text-base-content/30">/</span>
        <span className="text-base-content/80">{order?.orderCode ?? "Chi tiết"}</span>
      </nav>
      {right}
    </div>
  );

  if (isLoading) {
    return (
      <>
        {topBar(null)}
        <PageSkeleton />
      </>
    );
  }

  if (isError || !order) {
    return (
      <>
        {topBar(null)}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy đơn hàng hoặc không tải được thông tin.
          </p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  const next = getNextAction(order);

  return (
    <>
      {topBar(
        isOrderActive(order) && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              fullWidth={false}
              className="text-error hover:bg-error/10"
              disabled={actions.pending}
              leftIcon={<XCircle size={14} />}
              onClick={() => actions.cancel(order)}
            >
              Huỷ đơn
            </Button>
            {next && (
              <Button
                size="sm"
                fullWidth={false}
                loading={actions.pending}
                leftIcon={next.kind === "cod" ? <Banknote size={14} /> : <Check size={14} />}
                onClick={() => actions.advance(order)}
              >
                {next.label}
              </Button>
            )}
          </div>
        ),
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="heading-vn font-display text-2xl font-bold tracking-wide md:text-3xl">
              {order.orderCode}
            </h1>
            <Pill cfg={getOrderStatus(order.status)} />
            <Pill cfg={getOrderPayment(order)} />
            <span className="text-sm text-base-content/50">
              Đặt lúc {formatDateTime(order.createdAt)}
            </span>
          </header>

          <OrderStatusStepper status={order.status} updatedAt={order.updatedAt} />

          <OrderItemsCard items={order.items} totalAmount={order.totalAmount} />
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <OrderPaymentCard
            order={order}
            busy={actions.pending}
            onConfirmCod={() => actions.confirmCod(order)}
          />
          <OrderRecipientCard order={order} />
        </div>
      </div>
    </>
  );
}

// key={id}: đổi sang đơn khác thì dựng lại toàn bộ.
export default function OrderDetailPage() {
  const { id } = useParams();
  return <OrderDetailContent key={id} id={id} />;
}
