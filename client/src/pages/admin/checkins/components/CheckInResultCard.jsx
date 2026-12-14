import { CircleAlert, CircleCheck, CircleX, X } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { DENY_REASON_TITLE } from "@/utils/checkInStatus";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/formatDateTime";
import { formatTime } from "@/utils/formatTime";
import { EXPIRING_SOON_DAYS } from "@/utils/membershipPhase";

// Class viết đủ chuỗi để Tailwind quét được.
const TONE = {
  success: {
    box: "border-success/40 bg-success/10",
    text: "text-success",
    icon: CircleCheck,
  },
  warning: {
    box: "border-warning/40 bg-warning/10",
    text: "text-warning",
    icon: CircleAlert,
  },
  error: {
    box: "border-error/40 bg-error/10",
    text: "text-error",
    icon: CircleX,
  },
};

function Info({ label, children, className }) {
  return (
    <div>
      <dt className="text-xs text-base-content/50">{label}</dt>
      <dd className={cn("mt-1 font-medium", className)}>{children}</dd>
    </div>
  );
}

// Khung chờ giữ nguyên chiều cao để bố cục không nhảy khi kết quả hiện ra.
function IdleCard() {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-box border border-dashed border-base-content/15 px-6 text-center text-sm text-base-content/45">
      Kết quả check-in của lượt quét gần nhất sẽ hiện ở đây.
    </div>
  );
}

function Shell({ tone, title, subtitle, onDismiss, children }) {
  const { box, text, icon: Icon } = TONE[tone];
  return (
    <div role="status" className={cn("rounded-box border p-6", box)}>
      <div className="flex items-start gap-4">
        <Icon
          size={44}
          strokeWidth={1.75}
          className={cn("shrink-0", text)}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h2
            className={cn(
              "font-display text-3xl font-bold tracking-wide uppercase",
              text,
            )}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-base-content/70">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          aria-label="Đóng kết quả"
          onClick={onDismiss}
          className="cursor-pointer rounded-full p-1.5 text-base-content/50 outline-none transition-colors hover:bg-base-content/10 focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X size={16} />
        </button>
      </div>
      {children}
    </div>
  );
}

// outcome: null | { error } | { message, data: CheckInResultDto }
export default function CheckInResultCard({ outcome, onDismiss }) {
  if (!outcome) return <IdleCard />;

  // QR sai/hết hạn (400), không tìm thấy hội viên (404), mất mạng...
  if (outcome.error) {
    return (
      <Shell
        tone="error"
        title="Không check-in được"
        subtitle={outcome.error}
        onDismiss={onDismiss}
      />
    );
  }

  const { message, data } = outcome;
  const denied = data.outcome === "Denied";
  const duplicate = data.outcome === "AlreadyCheckedIn";
  const tone = denied ? "error" : duplicate ? "warning" : "success";
  const title = denied
    ? (DENY_REASON_TITLE[data.denyReason] ?? "Không cho vào")
    : duplicate
      ? "Đã check-in rồi"
      : "Cho vào";

  const soon = data.daysLeft != null && data.daysLeft <= EXPIRING_SOON_DAYS;

  return (
    <Shell
      tone={tone}
      title={title}
      // Với lượt được vào, thông tin đã nằm ở các ô bên dưới nên không lặp lại câu thông báo.
      subtitle={denied || duplicate ? message : undefined}
      onDismiss={onDismiss}
    >
      <div className="mt-6 flex items-center gap-4">
        <Avatar
          src={data.memberAvatarUrl}
          name={data.memberName}
          className="size-14 text-xl"
        />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{data.memberName}</p>
          {data.memberPhone && (
            <p className="text-sm text-base-content/55">{data.memberPhone}</p>
          )}
        </div>
      </div>

      {data.planName && (
        <dl className="mt-5 grid gap-4 border-t border-base-content/10 pt-5 sm:grid-cols-3">
          <Info label="Gói tập">{data.planName}</Info>
          <Info label="Thời hạn">
            <span className="whitespace-nowrap">
              {formatDate(data.planStartDate)} – {formatDate(data.planEndDate)}
            </span>
          </Info>
          {duplicate ? (
            <Info label="Vào lúc" className="tabular-nums">
              {formatTime(data.checkedInAt)}
            </Info>
          ) : data.daysLeft != null ? (
            <Info label="Còn lại" className={cn(soon && "text-warning")}>
              {data.daysLeft === 0
                ? "Hết hạn hôm nay"
                : `${data.daysLeft} ngày`}
            </Info>
          ) : null}
        </dl>
      )}

      {/* Gói chờ thanh toán: thu tiền ở trang Đăng ký gói rồi quét lại. Các lý do khác chỉ cần xem gói. */}
      {denied && data.membershipId && (
        <div className="mt-5">
          <Button
            to={`/admin/memberships/${data.membershipId}`}
            size="sm"
            variant={
              data.denyReason === "PendingPayment" ? "primary" : "outline"
            }
          >
            {data.denyReason === "PendingPayment"
              ? "Thu tiền tại Đăng ký gói"
              : "Xem đăng ký gói"}
          </Button>
        </div>
      )}
    </Shell>
  );
}
