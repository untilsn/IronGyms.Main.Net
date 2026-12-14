import Button from "@/components/ui/Button";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { PAYMENT_METHOD_LABEL } from "@/utils/orderStatus";
import { Eye, ReceiptText } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useMyOrderPayments } from "@/hooks/usePayments";
import { cn } from "@/utils/cn";

import {
  OrderStatusText,
  PaymentStatusBadge,
} from "./components/PaymentBadges";

const PAGE_SIZE = 10;

const FILTERS = [
  { label: "Tất cả", value: "" },
  { label: "Chờ thanh toán", value: "Pending" },
  { label: "Đã thanh toán", value: "Success" },
];

function SkeletonRows() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-box bg-base-200" />
      ))}
    </div>
  );
}

function EmptyState({ filtered }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 px-6 py-16 text-center">
      <ReceiptText size={36} className="text-base-content/30" />
      <p className="font-medium">
        {filtered ? "Không có đơn hàng phù hợp" : "Bạn chưa có đơn hàng nào"}
      </p>
      {!filtered && (
        <Button to="/shop" size="sm" fullWidth={false}>
          Đến cửa hàng
        </Button>
      )}
    </div>
  );
}

function PaymentRow({ item }) {
  return (
    <li className="flex flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-4 transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display font-semibold tracking-wide uppercase">
            {item.orderCode}
          </span>
          <PaymentStatusBadge status={item.status} />
        </div>
        <p className="text-sm text-base-content/70">
          {item.itemCount} sản phẩm ·{" "}
          {PAYMENT_METHOD_LABEL[item.method] ?? item.method}
        </p>
        <p className="text-xs text-base-content/50">
          Tạo lúc {formatDateTime(item.createdAt)}
          {item.paidAt && ` · Thanh toán lúc ${formatDateTime(item.paidAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 items-center justify-between gap-1 sm:flex-none sm:flex-col sm:items-end">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(item.amount)}
          </span>
          <OrderStatusText status={item.orderStatus} />
        </div>

        {/* Nút xem chi tiết: vào thẳng trang chi tiết đơn trong dashboard */}
        <Link
          to={`/dashboard/orders/${item.orderId}`}
          aria-label={`Xem chi tiết đơn ${item.orderCode}`}
          title="Xem chi tiết"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-base-content/15 text-base-content/70 outline-none transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Eye size={18} />
        </Link>
      </div>
    </li>
  );
}

export default function OrdersPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch, isPlaceholderData } =
    useMyOrderPayments({ status, page, pageSize: PAGE_SIZE });

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const changeFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight uppercase">
          Đơn hàng của tôi
        </h1>
        <p className="text-sm text-base-content/60">
          Theo dõi đơn hàng và trạng thái thanh toán của các sản phẩm bạn đã
          đặt.
        </p>
      </header>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Lọc theo trạng thái"
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={status === f.value}
            onClick={() => changeFilter(f.value)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
              status === f.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-base-300 text-base-content/70 hover:bg-base-200",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonRows />
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
          <p className="text-sm text-error">
            Không tải được lịch sử thanh toán.
          </p>
          <Button size="sm" variant="ghost" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState filtered={Boolean(status)} />
      ) : (
        <>
          <ul
            className={cn(
              "space-y-3 transition-opacity",
              isPlaceholderData && "opacity-60",
            )}
          >
            {items.map((item) => (
              <PaymentRow key={item.paymentId} item={item} />
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <Button
                size="sm"
                variant="ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Trước
              </Button>
              <span className="text-sm text-base-content/60">
                Trang {page} / {totalPages}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Sau →
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
