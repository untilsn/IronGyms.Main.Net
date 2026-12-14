// Trạng thái tài khoản dùng chung với hội viên: xem getAccountStatus trong utils/memberStatus.js.

// PT chưa đặt giờ rảnh thì hội viên không có slot để đặt lịch.
export const AVAILABILITY_STATUS = {
  set: { label: "Đã đặt giờ", className: "bg-success/15 text-success" },
  none: { label: "Chưa có giờ rảnh", className: "bg-warning/15 text-warning" },
};

export const getAvailabilityStatus = (hasAvailability) =>
  hasAvailability ? AVAILABILITY_STATUS.set : AVAILABILITY_STATUS.none;
