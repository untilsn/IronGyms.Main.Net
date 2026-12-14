import { getMembershipPhase } from "@/utils/membershipPhase";

// Hình thức check-in (CheckInMethod ở backend).
export const CHECKIN_METHOD = {
  QrCode: { label: "Quét QR", className: "bg-info/15 text-info" },
  Manual: { label: "Nhập tay", className: "bg-base-300 text-base-content/70" },
};

export const getCheckInMethod = (method) =>
  CHECKIN_METHOD[method] ?? {
    label: method ?? "—",
    className: "bg-base-300 text-base-content/70",
  };

// Lý do không cho vào (CheckInResultDto.DenyReason): các phase của gói + AccountInactive.
export const DENY_REASON_TITLE = {
  PendingPayment: "Gói chưa thanh toán",
  Upcoming: "Gói chưa bắt đầu",
  Expired: "Gói đã hết hạn",
  None: "Chưa có gói tập",
  AccountInactive: "Tài khoản bị khoá",
};

// Trạng thái gói trong ô tìm hội viên: dùng lại nhãn/màu của MembershipPhase, thêm "None" (chưa có gói nào).
export const getCheckInPhase = (phase) =>
  phase === "None"
    ? { label: "Chưa có gói", className: "bg-base-300 text-base-content/60" }
    : getMembershipPhase(phase);
