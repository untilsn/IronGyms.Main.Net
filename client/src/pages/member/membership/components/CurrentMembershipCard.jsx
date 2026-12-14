import {
  CalendarClock,
  CalendarDays,
  Dumbbell,
  Hourglass,
  RefreshCw,
} from "lucide-react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { daysLeft, progressPercent } from "@/utils/membershipDates";
import { MEMBERSHIP_STATUS } from "@/utils/membershipStatus";
import { formatDateOnly } from "@/utils/scheduleTime";
import { cn } from "@/utils/cn";
import UpcomingMemberships from "./UpcomingMemberships";

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-base-300 text-base-content/60">
        <Icon size={16} />
      </span>
      <div>
        <dt className="text-[11px] tracking-widest text-base-content/40 uppercase">
          {label}
        </dt>
        <dd className={cn("text-sm font-semibold", tone)}>{value}</dd>
      </div>
    </div>
  );
}

const BANNER_TONE = {
  warning: "border-warning/30 bg-warning/10 text-warning",
  error: "border-error/30 bg-error/10 text-error",
  neutral: "border-base-content/10 bg-base-300 text-base-content/70",
};

function Banner({ tone, children }) {
  return (
    <p
      className={cn(
        "mt-5 rounded-field border px-4 py-3 text-sm",
        BANNER_TONE[tone],
      )}
    >
      {children}
    </p>
  );
}

export default function CurrentMembershipCard({
  membership,
  upcoming = [],
  canRenew,
  onRenew,
}) {
  const {
    planName,
    status,
    startDate,
    endDate,
    ptSessionsTotal = 0,
    ptSessionsRemaining = 0,
  } = membership;
  const isActive = status === "Active";
  const remaining = daysLeft(endDate);
  const percent = progressPercent(startDate, endDate);
  const expiringSoon = isActive && remaining <= 7;
  // Đã có gói nối tiếp thì không cần nhắc "sắp hết hạn, hãy gia hạn" nữa.
  const needsRenew = expiringSoon && upcoming.length === 0;

  return (
    <section className="relative overflow-hidden rounded-box border border-base-content/10 bg-base-200 p-6 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
              Gói hiện tại
            </p>
            <h2
              className={cn(
                "heading-vn font-display text-3xl font-black tracking-tight uppercase md:text-4xl",
                isActive && "text-gradient-primary",
              )}
            >
              {planName}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {upcoming.length > 0 && (
              <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                +{upcoming.length} gói tiếp theo
              </span>
            )}
            <StatusBadge config={MEMBERSHIP_STATUS[status]} fallback={status} />
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <Stat
            icon={CalendarDays}
            label="Bắt đầu"
            value={formatDateOnly(startDate)}
          />
          <Stat
            icon={CalendarClock}
            label="Hết hạn"
            value={formatDateOnly(endDate)}
          />
          <Stat
            icon={Hourglass}
            label="Còn lại"
            value={
              isActive
                ? remaining === 0
                  ? "Hết hạn hôm nay"
                  : `${remaining} ngày`
                : "—"
            }
            tone={needsRenew ? "text-warning" : undefined}
          />
        </dl>

        {isActive && (
          <div className="mt-6">
            <div className="mb-1.5 flex justify-between text-xs text-base-content/50">
              <span>Tiến độ gói tập</span>
              <span>{percent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-base-300"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  needsRenew ? "bg-warning" : "bg-primary",
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}

        {/* Gói đã thanh toán đang xếp hàng sau gói hiện tại */}
        <UpcomingMemberships items={upcoming} />

        {/* Gói có kèm PT: số buổi còn lại + lối tắt sang trang đặt lịch */}
        {isActive && ptSessionsTotal > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-field border border-base-content/10 bg-base-300/60 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Dumbbell size={16} />
              </span>
              <div>
                <p className="text-[11px] tracking-widest text-base-content/40 uppercase">
                  Buổi PT còn lại
                </p>
                <p className="text-sm font-semibold">
                  {ptSessionsRemaining}/{ptSessionsTotal} buổi
                </p>
              </div>
            </div>
            <Button
              to="/dashboard/schedule/book"
              size="sm"
              fullWidth={false}
              className="rounded-lg"
            >
              Đặt lịch PT
            </Button>
          </div>
        )}

        {/* Mỗi trạng thái một thông điệp riêng */}
        {needsRenew && (
          <Banner tone="warning">
            Gói của bạn sắp hết hạn. Gia hạn sớm để không gián đoạn lịch tập.
          </Banner>
        )}
        {status === "Expired" && (
          <Banner tone="error">
            Gói tập đã hết hạn. Gia hạn lại gói này hoặc chọn một gói khác bên
            dưới.
          </Banner>
        )}
        {status === "PendingPayment" && (
          <Banner tone="warning">
            Gói đang chờ thanh toán. Nếu bạn chọn tiền mặt, hãy thanh toán tại
            quầy để nhân viên kích hoạt gói.
          </Banner>
        )}
        {status === "Cancelled" && (
          <Banner tone="neutral">
            Gói này đã bị huỷ và không thể gia hạn. Hãy chọn một gói mới bên
            dưới.
          </Banner>
        )}

        {canRenew && (
          <Button
            variant={
              status === "Expired" || needsRenew ? "primary" : "outline"
            }
            size="sm"
            fullWidth={false}
            leftIcon={<RefreshCw size={14} />}
            onClick={onRenew}
            className="mt-5 rounded-lg"
          >
            Gia hạn gói này
          </Button>
        )}
      </div>
    </section>
  );
}
