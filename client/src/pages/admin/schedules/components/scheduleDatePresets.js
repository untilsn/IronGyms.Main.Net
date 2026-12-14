import { addDays, todayVnKey } from "@/utils/scheduleTime";

// Khoảng ngày cho Lịch PT, tính theo NGÀY GIỜ VN (không phụ thuộc múi giờ trình duyệt).
// "Tất cả" để from/to rỗng = không giới hạn.
export function getSchedulePresets(todayKey = todayVnKey()) {
  const [y, m] = todayKey.split("-").map(Number);
  const pad = (n) => String(n).padStart(2, "0");
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();

  return [
    { value: "all", label: "Tất cả", from: "", to: "" },
    { value: "today", label: "Hôm nay", from: todayKey, to: todayKey },
    {
      value: "tomorrow",
      label: "Ngày mai",
      from: addDays(todayKey, 1),
      to: addDays(todayKey, 1),
    },
    {
      value: "next7",
      label: "7 ngày tới",
      from: todayKey,
      to: addDays(todayKey, 6),
    },
    {
      value: "thisMonth",
      label: "Tháng này",
      from: `${y}-${pad(m)}-01`,
      to: `${y}-${pad(m)}-${pad(lastDay)}`,
    },
  ];
}
