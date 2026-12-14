import { toInputDate } from "@/utils/dateRange";

// Khoảng ngày cho lịch sử check-in. "Hôm nay" để from/to rỗng: backend hiểu là hôm nay theo giờ VN,
// nên tab mở qua nửa đêm vẫn đúng mà không phải tự tính ngày ở client.
export function getCheckInPresets(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  return [
    { value: "today", label: "Hôm nay", from: "", to: "" },
    {
      value: "yesterday",
      label: "Hôm qua",
      from: toInputDate(new Date(y, m, d - 1)),
      to: toInputDate(new Date(y, m, d - 1)),
    },
    {
      value: "last7",
      label: "7 ngày qua",
      from: toInputDate(new Date(y, m, d - 6)),
      to: toInputDate(now),
    },
    {
      value: "thisMonth",
      label: "Tháng này",
      from: toInputDate(new Date(y, m, 1)),
      to: toInputDate(new Date(y, m + 1, 0)),
    },
  ];
}
