import { Eye } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate } from "@/utils/formatDateTime";
import {
  getProductStatus,
  getStockKey,
  getStockStatus,
} from "@/utils/productStatus";

import ProductThumb from "./ProductThumb";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

const MUTED = <span className="text-base-content/30">—</span>;

// accessorKey của cột sắp xếp được phải nằm trong SORTABLE_KEYS của trang.
// table.options.meta: { onView(product), linkTo(product), linkState }.
export const productRevenueColumns = [
  {
    accessorKey: "productName",
    header: "Sản phẩm",
    cell: ({ row, table }) => {
      const p = row.original;
      const { linkTo, linkState } = table.options.meta;
      return (
        <div className="flex items-center gap-3">
          <ProductThumb src={p.imageUrl} />
          <div className="min-w-0">
            <Link
              to={linkTo(p)}
              state={linkState}
              className="font-medium transition-colors hover:text-primary"
            >
              {p.productName}
            </Link>
            <p className="mt-0.5 text-xs text-base-content/45">
              {p.categoryName} · {formatCurrency(p.currentPrice)}
            </p>
            {!p.isActive && (
              <Pill
                cfg={getProductStatus(false)}
                className="mt-1 px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "unitsSold",
    header: "Đã bán",
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue().toLocaleString("vi-VN")}</span>
    ),
  },
  {
    accessorKey: "revenue",
    header: "Doanh thu",
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums">
        {formatCurrency(getValue())}
      </span>
    ),
  },
  {
    accessorKey: "revenueShare",
    header: "Tỷ trọng",
    cell: ({ getValue }) => {
      const share = getValue();
      return (
        <div className="flex min-w-32 items-center gap-2">
          <div
            role="progressbar"
            aria-valuenow={share}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-300"
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(100, share)}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs text-base-content/60 tabular-nums">
            {share.toLocaleString("vi-VN")}%
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "pendingAmount",
    header: "Chờ thu",
    cell: ({ row, getValue }) =>
      row.original.pendingUnits > 0 ? (
        <div className="text-warning tabular-nums">
          {formatCurrency(getValue())}
          <span className="ml-1.5 text-xs opacity-70">
            ({row.original.pendingUnits})
          </span>
        </div>
      ) : (
        MUTED
      ),
  },
  {
    accessorKey: "stockQuantity",
    header: "Tồn kho",
    cell: ({ row, getValue }) => {
      const qty = getValue();
      // Chỉ cảnh báo với sản phẩm còn bán: sản phẩm đã ẩn hết hàng là bình thường.
      const warn = row.original.isActive && getStockKey(qty) !== "in";
      return warn ? (
        <Pill cfg={getStockStatus(qty)} className="px-2 py-0.5 text-[11px]" />
      ) : (
        <span className="tabular-nums">{qty.toLocaleString("vi-VN")}</span>
      );
    },
  },
  {
    accessorKey: "lastSoldAt",
    header: "Bán gần nhất",
    cell: ({ getValue }) =>
      getValue() ? (
        <span className="whitespace-nowrap text-base-content/70">
          {formatDate(getValue())}
        </span>
      ) : (
        <span className="text-xs text-base-content/40">Chưa bán</span>
      ),
  },
  {
    id: "actions",
    header: "Thao tác",
    enableSorting: false,
    cell: ({ row, table }) => (
      <button
        type="button"
        title="Xem doanh thu sản phẩm"
        aria-label="Xem doanh thu sản phẩm"
        className={actionBtn}
        onClick={() => table.options.meta.onView(row.original)}
      >
        <Eye size={16} />
      </button>
    ),
  },
];

// Cột xuất file (dạng text, khác cột hiển thị). Số tiền để dạng số để Excel còn cộng được.
export const productRevenueExportColumns = [
  { header: "Sản phẩm", value: (p) => p.productName },
  { header: "Danh mục", value: (p) => p.categoryName },
  { header: "Trạng thái", value: (p) => getProductStatus(p.isActive).label },
  { header: "Giá hiện tại (VND)", value: (p) => p.currentPrice },
  { header: "Tồn kho", value: (p) => p.stockQuantity },
  { header: "Đã bán", value: (p) => p.unitsSold },
  { header: "Doanh thu (VND)", value: (p) => p.revenue },
  { header: "Giá bán TB (VND)", value: (p) => p.averagePrice },
  { header: "Tỷ trọng (%)", value: (p) => p.revenueShare },
  { header: "Số đơn", value: (p) => p.orderCount },
  { header: "Chờ thu (VND)", value: (p) => p.pendingAmount },
  { header: "Hoàn / huỷ (VND)", value: (p) => p.returnedAmount },
  { header: "Bán gần nhất", value: (p) => formatDate(p.lastSoldAt) },
];
