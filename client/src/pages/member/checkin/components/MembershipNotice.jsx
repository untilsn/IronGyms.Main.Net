import { CircleAlert, CircleCheck, Info } from "lucide-react";

import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/formatDateTime";
import { daysLeft, daysUntil } from "@/utils/membershipDates";

// Class viết đủ chuỗi để Tailwind quét được.
const TONE = {
  success: {
    box: "border-success/30 bg-success/10",
    text: "text-success",
    icon: CircleCheck,
  },
  warning: {
    box: "border-warning/30 bg-warning/10",
    text: "text-warning",
    icon: CircleAlert,
  },
  error: {
    box: "border-error/30 bg-error/10",
    text: "text-error",
    icon: CircleAlert,
  },
  info: {
    box: "border-info/30 bg-info/10",
    text: "text-info",
    icon: Info,
  },
};

// Cho hội viên biết TRƯỚC khi ra quầy là gói có cho vào được không. Quầy vẫn là nơi quyết định cuối cùng.
// membership: gói "hiện tại" từ pickCurrentMembership (status đã qua effectiveStatus) hoặc null.
function describe(membership) {
  if (!membership) {
    return {
      tone: "warning",
      title: "Bạn chưa có gói tập",
      text: "Đăng ký gói để được vào phòng tập.",
      action: "Chọn gói tập",
    };
  }

  const { status, planName, startDate, endDate } = membership;

  if (status === "PendingPayment") {
    return {
      tone: "warning",
      title: `Gói ${planName} chưa thanh toán`,
      text: "Nhân viên cần xác nhận thu tiền tại quầy thì bạn mới vào được.",
    };
  }

  if (status === "Active" && daysUntil(startDate) > 0) {
    return {
      tone: "info",
      title: `Gói ${planName} chưa bắt đầu`,
      text: `Bạn vào được từ ngày ${formatDate(startDate)}.`,
    };
  }

  if (status === "Active") {
    const left = daysLeft(endDate);
    return {
      tone: "success",
      title: `Gói ${planName} đang hoạt động`,
      text:
        left === 0
          ? "Hôm nay là ngày cuối của gói."
          : `Còn ${left} ngày, đến hết ngày ${formatDate(endDate)}.`,
    };
  }

  return {
    tone: "error",
    title: `Gói ${planName} ${status === "Cancelled" ? "đã huỷ" : "đã hết hạn"}`,
    text: "Gia hạn hoặc chọn gói mới để vào phòng tập.",
    action: "Gia hạn gói",
  };
}

export default function MembershipNotice({ membership }) {
  const { tone, title, text, action } = describe(membership);
  const { box, text: textTone, icon: Icon } = TONE[tone];

  return (
    <div className={cn("flex items-start gap-3 rounded-box border p-4", box)}>
      <Icon
        size={20}
        className={cn("mt-0.5 shrink-0", textTone)}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-semibold", textTone)}>{title}</p>
        <p className="mt-0.5 text-sm text-base-content/65">{text}</p>
        {action && (
          <Button
            to="/dashboard/membership"
            size="xs"
            variant="outline"
            className="mt-3"
          >
            {action}
          </Button>
        )}
      </div>
    </div>
  );
}
