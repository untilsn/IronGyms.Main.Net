import { Banknote, Check, Eye } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate, formatDateTime } from "@/utils/formatDateTime";
import {
  FULFILLMENT_LABEL,
  PAYMENT_METHOD_LABEL,
  getNextAction,
  getOrderPayment,
  getOrderStatus,
} from "@/utils/orderStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-40";

const METHOD_SHORT = { Cod: "COD", PayPal: "PayPal" };

// Sắp xếp làm bằng ô chọn phía trên bảng (backend sắp theo mẫu có sẵn), nên mọi cột tắt sort.
export const orderColumns = [
  {
    id: "order",
    header: "Đơn hàng",
    enableSorting: false,
    cell: ({ row, table }) => (
      <div>
        <Link
          to={`/admin/orders/${row.original.id}`}
          state={table.options.meta.linkState}
          className="font-medium tracking-wide transition-colors hover:text-primary"
        >
          {row.original.orderCode}
        </Link>
        <p className="mt-0.5 text-xs text-base-content/50">
          {formatDateTime(row.original.createdAt)}
        </p>
      </div>
    ),
  },
  {
    id: "recipient",
    header: "Người nhận",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="min-w-40">
        <p className="font-medium">{row.original.recipientName}</p>
        <p className="mt-0.5 text-xs text-base-content/50">
          {row.original.recipientPhone}
          {row.original.memberName && row.original.memberName !== row.original.recipientName
            ? ` · TK: ${row.original.memberName}`
            : ""}
        </p>
      </div>
    ),
  },
  {
    id: "fulfillment",
    header: "Hình thức nhận",
    enableSorting: false,
    cell: ({ row }) => FULFILLMENT_LABEL[row.original.fulfillmentMethod] ?? "—",
  },
  {
    id: "total",
    header: "Tổng tiền",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="whitespace-nowrap">
        <p className="font-semibold">{formatCurrency(row.original.totalAmount)}</p>
        <p className="mt-0.5 text-xs text-base-content/50">
          {row.original.itemCount} sản phẩm
        </p>
      </div>
    ),
  },
  {
    id: "payment",
    header: "Thanh toán",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1">
        <Pill cfg={getOrderPayment(row.original)} />
        <span className="text-xs text-base-content/50">
          {METHOD_SHORT[row.original.paymentMethod] ?? ""}
        </span>
      </div>
    ),
  },
  {
    id: "status",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getOrderStatus(row.original.status)} />,
  },
  {
    id: "actions",
    header: "Thao tác",
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onAdvance, busy } = table.options.meta;
      const order = row.original;
      const next = getNextAction(order);
      return (
        <div className="flex items-center gap-1">
          <button type="button" title="Xem chi tiết" aria-label="Xem chi tiết" className={actionBtn} onClick={() => onView(order)}>
            <Eye size={16} />
          </button>
          {next && (
            <button
              type="button"
              title={next.label}
              aria-label={next.label}
              className={actionBtn}
              disabled={busy}
              onClick={() => onAdvance(order)}
            >
              {next.kind === "cod" ? <Banknote size={16} /> : <Check size={16} />}
            </button>
          )}
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const orderExportColumns = [
  { header: "Mã đơn", value: (o) => o.orderCode },
  { header: "Ngày đặt", value: (o) => formatDate(o.createdAt) },
  { header: "Người nhận", value: (o) => o.recipientName },
  { header: "Số điện thoại", value: (o) => o.recipientPhone },
  { header: "Tài khoản hội viên", value: (o) => o.memberName },
  { header: "Hình thức nhận", value: (o) => FULFILLMENT_LABEL[o.fulfillmentMethod] ?? "" },
  { header: "Số sản phẩm", value: (o) => o.itemCount },
  { header: "Tổng tiền (VNĐ)", value: (o) => o.totalAmount },
  { header: "Phương thức TT", value: (o) => PAYMENT_METHOD_LABEL[o.paymentMethod] ?? "" },
  { header: "Trạng thái TT", value: (o) => getOrderPayment(o).label },
  { header: "Trạng thái đơn", value: (o) => getOrderStatus(o.status).label },
];
