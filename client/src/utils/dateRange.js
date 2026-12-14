// Khoảng ngày dùng cho bộ lọc báo cáo. Giá trị dạng YYYY-MM-DD khớp <input type="date"> và query API.

const pad = (n) => String(n).padStart(2, "0");

export const toInputDate = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function getDatePresets(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  return [
    { value: "all", label: "Toàn thời gian", from: "", to: "" },
    {
      value: "thisMonth",
      label: "Tháng này",
      from: toInputDate(new Date(y, m, 1)),
      to: toInputDate(new Date(y, m + 1, 0)),
    },
    {
      value: "lastMonth",
      label: "Tháng trước",
      from: toInputDate(new Date(y, m - 1, 1)),
      to: toInputDate(new Date(y, m, 0)),
    },
    {
      value: "last30",
      label: "30 ngày qua",
      from: toInputDate(new Date(y, m, d - 29)),
      to: toInputDate(now),
    },
    {
      value: "thisYear",
      label: "Năm nay",
      from: toInputDate(new Date(y, 0, 1)),
      to: toInputDate(new Date(y, 11, 31)),
    },
  ];
}

// Khoảng đang chọn trùng preset nào; không trùng thì là "custom".
export const matchPreset = (presets, from, to) =>
  presets.find((p) => p.from === from && p.to === to)?.value ?? "custom";
