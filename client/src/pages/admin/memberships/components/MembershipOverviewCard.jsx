import { CalendarCheck } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import AdminInfoItem from "@/components/admin/AdminInfoItem";
import Pill from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate, formatDateTime } from "@/utils/formatDateTime";
import { daysUntil, progressPercent } from "@/utils/membershipDates";
import { EXPIRING_SOON_DAYS, getMembershipPhase } from "@/utils/membershipPhase";
import { durationLabel } from "@/utils/planPricing";

export default function MembershipOverviewCard({ membership: m }) {
  const isActive = m.phase === "Active";
  const soon = isActive && m.daysLeft <= EXPIRING_SOON_DAYS;

  return (
    <AdminCard
      title="Gói tập"
      icon={CalendarCheck}
      action={<Pill cfg={getMembershipPhase(m.phase)} />}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-bold">{m.planName}</p>
          <p className="mt-1 text-sm text-base-content/50">
            Thời hạn gói {durationLabel(m.planDurationDays)}
          </p>
        </div>
        <p className="text-2xl font-bold tabular-nums">{formatCurrency(m.price)}</p>
      </div>

      {isActive && (
        <div className="mt-5">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-base-content/50">Tiến độ sử dụng</span>
            <span className={cn(soon ? "text-warning" : "text-base-content/60")}>
              {m.daysLeft === 0 ? "Hết hạn hôm nay" : `Còn ${m.daysLeft} ngày`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent(m.startDate, m.endDate)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-base-300"
          >
            <div
              className={cn("h-full rounded-full", soon ? "bg-warning" : "bg-success")}
              style={{ width: `${progressPercent(m.startDate, m.endDate)}%` }}
            />
          </div>
        </div>
      )}

      {m.phase === "Upcoming" && (
        <p className="mt-5 rounded-lg bg-info/10 px-4 py-2.5 text-sm text-info">
          Đã thanh toán, gói sẽ bắt đầu sau {daysUntil(m.startDate)} ngày (nối tiếp gói hiện tại của hội viên).
        </p>
      )}
      {m.phase === "PendingPayment" && (
        <p className="mt-5 rounded-lg bg-warning/10 px-4 py-2.5 text-sm text-warning">
          Chưa thanh toán. Ngày dưới đây chỉ là dự kiến, sẽ được chốt lại khi thanh toán thành công.
        </p>
      )}

      <dl className="mt-6 grid gap-5 sm:grid-cols-3">
        <AdminInfoItem label={m.phase === "PendingPayment" ? "Bắt đầu (dự kiến)" : "Bắt đầu"}>
          {formatDate(m.startDate)}
        </AdminInfoItem>
        <AdminInfoItem label={m.phase === "PendingPayment" ? "Hết hạn (dự kiến)" : "Hết hạn"}>
          {formatDate(m.endDate)}
        </AdminInfoItem>
        <AdminInfoItem label="Đăng ký lúc">{formatDateTime(m.createdAt)}</AdminInfoItem>
      </dl>
    </AdminCard>
  );
}
