import { Banknote, Eye } from "lucide-react";
import { Link } from "react-router-dom";

import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate, formatDateTime } from "@/utils/formatDateTime";
import { daysUntil } from "@/utils/membershipDates";
import { EXPIRING_SOON_DAYS, getMembershipPhase } from "@/utils/membershipPhase";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS,
} from "@/utils/membershipStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-40";

const MUTED = <span className="text-base-content/30">—</span>;

// Dòng phụ dưới khoảng ngày: còn bao lâu / bao lâu nữa bắt đầu.
function renderPeriodHint(m) {
  if (m.phase === "Active") {
    const soon = m.daysLeft <= EXPIRING_SOON_DAYS;
    return (
      <p className={cn("mt-0.5 text-xs", soon ? "text-warning" : "text-base-content/45")}>
        {m.daysLeft === 0 ? "Hết hạn hôm nay" : `Còn ${m.daysLeft} ngày`}
      </p>
    );
  }
  if (m.phase === "Upcoming") {
    return (
      <p className="mt-0.5 text-xs text-base-content/45">
        Bắt đầu sau {daysUntil(m.startDate)} ngày
      </p>
    );
  }
  if (m.phase === "PendingPayment") {
    return <p className="mt-0.5 text-xs text-base-content/45">Ngày dự kiến</p>;
  }
  return null;
}

// accessorKey của cột sắp xếp được phải trùng key sort mà AdminMembershipService hỗ trợ.
export const membershipColumns = [
  {
    accessorKey: "memberName",
    header: "Hội viên",
    cell: ({ row, table }) => {
      const m = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar src={m.memberAvatarUrl} name={m.memberName} />
          <div className="min-w-0">
            <Link
              to={`/admin/memberships/${m.id}`}
              state={table.options.meta.linkState}
              className="font-medium transition-colors hover:text-primary"
            >
              {m.memberName}
            </Link>
            <p className="truncate text-xs text-base-content/45">
              {m.memberPhone || m.memberEmail}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "planName",
    header: "Gói tập",
    cell: ({ row }) => {
      const m = row.original;
      return (
        <div>
          <p className="font-medium">{m.planName}</p>
          {m.ptSessionsTotal > 0 && (
            <p className="mt-0.5 text-xs text-base-content/45">
              PT {m.ptSessionsUsed}/{m.ptSessionsTotal} buổi
            </p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "endDate",
    header: "Thời hạn",
    cell: ({ row }) => {
      const m = row.original;
      return (
        <div>
          <p className="whitespace-nowrap">
            {formatDate(m.startDate)} – {formatDate(m.endDate)}
          </p>
          {renderPeriodHint(m)}
        </div>
      );
    },
  },
  {
    accessorKey: "price",
    header: "Giá",
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums">{formatCurrency(getValue())}</span>
    ),
  },
  {
    id: "payment",
    header: "Thanh toán",
    enableSorting: false,
    cell: ({ row }) => {
      const m = row.original;
      if (!m.paymentStatus) return MUTED;
      const status = PAYMENT_STATUS[m.paymentStatus];
      return (
        <div className="space-y-1">
          <p className="text-xs text-base-content/60">
            {PAYMENT_METHOD_LABEL[m.paymentMethod] ?? m.paymentMethod}
          </p>
          <Pill
            cfg={status ?? { label: m.paymentStatus, className: "bg-base-300 text-base-content/70" }}
            className="px-2 py-0.5 text-[11px]"
          />
        </div>
      );
    },
  },
  {
    id: "phase",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getMembershipPhase(row.original.phase)} />,
  },
  {
    accessorKey: "createdAt",
    header: "Đăng ký lúc",
    sortDescFirst: true,
    cell: ({ getValue }) => (
      <span className="whitespace-nowrap text-base-content/70">
        {formatDateTime(getValue())}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <div className="w-full text-center">Thao tác</div>,
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onConfirmCod, canConfirmCod, confirming } = table.options.meta;
      const m = row.original;
      return (
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            title="Xem chi tiết"
            aria-label="Xem chi tiết"
            className={actionBtn}
            onClick={() => onView(m)}
          >
            <Eye size={16} />
          </button>
          {canConfirmCod(m) && (
            <button
              type="button"
              title="Xác nhận đã thu tiền"
              aria-label="Xác nhận đã thu tiền"
              className={cn(actionBtn, "text-success hover:bg-success/10 hover:text-success")}
              disabled={confirming}
              onClick={() => onConfirmCod(m)}
            >
              <Banknote size={16} />
            </button>
          )}
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị). Số tiền để dạng số để Excel còn cộng được.
export const membershipExportColumns = [
  { header: "Hội viên", value: (m) => m.memberName },
  { header: "Email", value: (m) => m.memberEmail },
  { header: "Số điện thoại", value: (m) => m.memberPhone },
  { header: "Gói tập", value: (m) => m.planName },
  { header: "Giá (VND)", value: (m) => m.price },
  { header: "Bắt đầu", value: (m) => formatDate(m.startDate) },
  { header: "Hết hạn", value: (m) => formatDate(m.endDate) },
  {
    header: "Buổi PT (đã dùng/tổng)",
    value: (m) => (m.ptSessionsTotal > 0 ? `${m.ptSessionsUsed}/${m.ptSessionsTotal}` : ""),
  },
  { header: "Phương thức", value: (m) => PAYMENT_METHOD_LABEL[m.paymentMethod] ?? "" },
  { header: "Thanh toán", value: (m) => PAYMENT_STATUS[m.paymentStatus]?.label ?? "" },
  { header: "Trạng thái", value: (m) => getMembershipPhase(m.phase).label },
  { header: "Đăng ký lúc", value: (m) => formatDateTime(m.createdAt) },
];
