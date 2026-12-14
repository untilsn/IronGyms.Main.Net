// Thứ hai đầu tuần (khớp cách backend sắp xếp giờ rảnh).
// key = tên enum DayOfWeek mà API trả/nhận.
export const WEEKDAYS = [
  { key: "Monday", label: "Thứ hai", short: "T2" },
  { key: "Tuesday", label: "Thứ ba", short: "T3" },
  { key: "Wednesday", label: "Thứ tư", short: "T4" },
  { key: "Thursday", label: "Thứ năm", short: "T5" },
  { key: "Friday", label: "Thứ sáu", short: "T6" },
  { key: "Saturday", label: "Thứ bảy", short: "T7" },
  { key: "Sunday", label: "Chủ nhật", short: "CN" },
];

const KEY_BY_INDEX = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// API trả dạng chữ ("Monday") nhưng backend cũng chấp nhận số 0-6, nên chuẩn hoá về chữ.
export const weekdayKey = (value) =>
  typeof value === "number" ? KEY_BY_INDEX[value] : value;
