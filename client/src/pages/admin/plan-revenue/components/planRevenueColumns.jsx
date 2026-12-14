import { Eye } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate } from "@/utils/formatDateTime";
import { durationLabel } from "@/utils/planPricing";
import { getPlanStatus } from "@/utils/planStatus";

import PlanBadges from "../../membership-plans/components/PlanBadges";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

const MUTED = <span className="text-base-content/30">—</span>;

// accessorKey của cột sắp xếp được phải nằm trong SORTABLE_KEYS của trang.
export const planRevenueColumns = [
  {
    accessorKey: "planName",
    header: "Gói tập",
    cell: ({ row, table }) => {
      const p = row.original;
      return (
        <div className="min-w-0">
          <Link
            to={`/admin/membership-plans/${p.planId}`}
            state={table.options.meta.linkState}
            className="font-medium transition-colors hover:text-primary"
          >
            {p.planName}
          </Link>
          <p className="mt-0.5 text-xs text-base-content/45">
            {durationLabel(p.durationDays)} · {formatCurrency(p.currentPrice)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 empty:hidden">
            <PlanBadges plan={{ ...p, isFeatured: false }} />
            {!p.isActive && (
              <Pill
                cfg={getPlanStatus(false)}
                className="px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "soldCount",
    header: "Lượt bán",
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
    accessorKey: "averageRevenue",
    header: "TB / lượt",
    cell: ({ row, getValue }) =>
      row.original.soldCount > 0 ? (
        <span className="tabular-nums">{formatCurrency(getValue())}</span>
      ) : (
        MUTED
      ),
  },
  {
    accessorKey: "pendingAmount",
    header: "Chờ thu",
    cell: ({ row, getValue }) =>
      row.original.pendingCount > 0 ? (
        <div className="text-warning tabular-nums">
          {formatCurrency(getValue())}
          <span className="ml-1.5 text-xs opacity-70">
            ({row.original.pendingCount})
          </span>
        </div>
      ) : (
        MUTED
      ),
  },
  {
    accessorKey: "lastPaidAt",
    header: "Thu gần nhất",
    cell: ({ getValue }) =>
      getValue() ? (
        <span className="whitespace-nowrap text-base-content/70">
          {formatDate(getValue())}
        </span>
      ) : (
        MUTED
      ),
  },
  {
    id: "actions",
    header: "Thao tác",
    enableSorting: false,
    cell: ({ row, table }) => (
      <button
        type="button"
        title="Xem chi tiết gói"
        aria-label="Xem chi tiết gói"
        className={actionBtn}
        onClick={() => table.options.meta.onView(row.original)}
      >
        <Eye size={16} />
      </button>
    ),
  },
];

// Cột xuất file (dạng text, khác cột hiển thị). Số tiền để dạng số để Excel còn cộng được.
export const planRevenueExportColumns = [
  { header: "Gói tập", value: (p) => p.planName },
  { header: "Trạng thái", value: (p) => getPlanStatus(p.isActive).label },
  { header: "Giá hiện tại (VND)", value: (p) => p.currentPrice },
  { header: "Thời hạn (ngày)", value: (p) => p.durationDays },
  { header: "Buổi PT", value: (p) => p.ptSessionCount },
  { header: "Lượt bán", value: (p) => p.soldCount },
  { header: "Doanh thu (VND)", value: (p) => p.revenue },
  { header: "Tỷ trọng (%)", value: (p) => p.revenueShare },
  { header: "TB / lượt (VND)", value: (p) => p.averageRevenue },
  { header: "Chờ thu (VND)", value: (p) => p.pendingAmount },
  { header: "Đã hoàn (VND)", value: (p) => p.refundedAmount },
  { header: "Thu gần nhất", value: (p) => formatDate(p.lastPaidAt) },
];
