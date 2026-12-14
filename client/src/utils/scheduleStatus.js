// Trạng thái buổi PT (khớp enum ScheduleStatus ở backend, API trả dạng chữ).
export const SCHEDULE_STATUS = {
  Booked: { label: "Đã đặt", className: "bg-info/15 text-info" },
  Completed: {
    label: "Đã hoàn thành",
    className: "bg-success/15 text-success",
  },
  Cancelled: {
    label: "Đã huỷ",
    className: "bg-base-300 text-base-content/60",
  },
  LateCancelled: {
    label: "Huỷ muộn",
    className: "bg-warning/15 text-warning",
  },
  NoShow: { label: "Vắng mặt", className: "bg-error/15 text-error" },
  // Trạng thái chỉ để hiển thị: buổi đã qua giờ kết thúc nhưng PT chưa xác nhận.
  AwaitingConfirm: {
    label: "Chờ xác nhận",
    className: "bg-base-300 text-base-content/60",
  },
};

// Buổi vẫn là Booked nhưng đã kết thúc -> chờ PT/nhân viên đánh dấu kết quả.
export function getDisplayStatus(schedule, now = Date.now()) {
  if (schedule.status === "Booked" && new Date(schedule.endTime) < now) {
    return "AwaitingConfirm";
  }
  return schedule.status;
}

// Buổi đang ở trạng thái Booked và chưa bắt đầu thì member mới huỷ được (backend cũng chặn).
export const canCancelSchedule = (schedule, now = Date.now()) =>
  schedule.status === "Booked" && new Date(schedule.startTime) > now;

// Trainer chỉ đánh dấu hoàn thành khi buổi đang Booked và đã tới giờ bắt đầu (backend cũng chặn).
export const canCompleteSchedule = (schedule, now = Date.now()) =>
  schedule.status === "Booked" && new Date(schedule.startTime) <= now;

// Vắng mặt: chỉ sau giờ bắt đầu 15 phút (khớp ScheduleRules.NoShowGracePeriod ở backend).
export const NO_SHOW_GRACE_MINUTES = 15;
export const canMarkNoShow = (schedule, now = Date.now()) =>
  schedule.status === "Booked" &&
  now >= new Date(schedule.startTime).getTime() + NO_SHOW_GRACE_MINUTES * 60_000;
