// Trạng thái HIỆU LỰC của lượt đăng ký gói (backend tính sẵn ở trường `phase`, xem MembershipPhase).
// Khác utils/membershipStatus.js (trạng thái thô trong DB, dùng ở khu hội viên): ở đây gói đã trả tiền
// nhưng chưa tới ngày bắt đầu là "Chờ bắt đầu", gói Active quá hạn là "Đã hết hạn".
export const MEMBERSHIP_PHASE = {
  PendingPayment: { label: "Chờ thanh toán", className: "bg-warning/15 text-warning" },
  Active: { label: "Đang hoạt động", className: "bg-success/15 text-success" },
  Upcoming: { label: "Chờ bắt đầu", className: "bg-info/15 text-info" },
  Expired: { label: "Đã hết hạn", className: "bg-error/15 text-error" },
  Cancelled: { label: "Đã huỷ", className: "bg-base-300 text-base-content/60" },
};

export const getMembershipPhase = (phase) =>
  MEMBERSHIP_PHASE[phase] ?? {
    label: phase ?? "—",
    className: "bg-base-300 text-base-content/70",
  };

// Còn <= số ngày này thì báo "sắp hết hạn" (khớp ExpiringSoonDays ở backend).
export const EXPIRING_SOON_DAYS = 7;
