const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
});

// Giờ:phút theo giờ Việt Nam (backend lưu UTC) - dùng cho danh sách check-in.
export const formatTime = (value) =>
  value ? timeFormatter.format(new Date(value)) : "";
