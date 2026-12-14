const MS_PER_DAY = 86_400_000;

// Backend trả DateOnly "YYYY-MM-DD". Dựng Date theo GIỜ ĐỊA PHƯƠNG: new Date("2026-10-08")
// bị hiểu là 0h UTC, ở múi giờ +7 sẽ lệch giờ và có thể sai ngày khi so sánh.
const toLocalDate = (value) => {
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

const startOfToday = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};

export const daysLeft = (endDate) =>
  Math.max(0, Math.round((toLocalDate(endDate) - startOfToday()) / MS_PER_DAY));

// Số ngày nữa tới một mốc (vd ngày bắt đầu của gói xếp hàng).
export const daysUntil = daysLeft;

// Gói đã tới ngày bắt đầu chưa. Gói đã thanh toán nhưng xếp hàng sau gói hiện tại thì StartDate ở tương lai.
const isStarted = (m) => toLocalDate(m.startDate) <= startOfToday();

export function progressPercent(startDate, endDate) {
  const start = toLocalDate(startDate);
  const total = toLocalDate(endDate) - start;
  if (total <= 0) return 100;
  return Math.min(
    100,
    Math.max(0, Math.round(((startOfToday() - start) / total) * 100)),
  );
}

// Active nhưng đã quá EndDate (job chuyển trạng thái chưa chạy) thì coi là Expired.
export const effectiveStatus = (m) =>
  m.status === "Active" && toLocalDate(m.endDate) < startOfToday()
    ? "Expired"
    : m.status;

// "Gói hiện tại": ưu tiên gói đang chạy (đã bắt đầu, hết hạn sớm nhất - khớp DashboardService), rồi gói chờ
// thanh toán, cuối cùng là gói gần nhất (đã hết hạn/huỷ). Gói xếp hàng (chưa bắt đầu) chỉ lên khi chưa có
// gói nào đang chạy.
export function pickCurrentMembership(list) {
  const byStartDesc = [...list].sort(
    (a, b) => toLocalDate(b.startDate) - toLocalDate(a.startDate),
  );
  const active = list
    .filter((m) => m.status === "Active")
    .sort(
      (a, b) =>
        Number(!isStarted(a)) - Number(!isStarted(b)) ||
        toLocalDate(a.endDate) - toLocalDate(b.endDate),
    )[0];

  return (
    active ??
    byStartDesc.find((m) => m.status === "PendingPayment") ??
    byStartDesc[0] ??
    null
  );
}

// Các gói đã thanh toán nhưng CHƯA bắt đầu (xếp hàng nối tiếp gói hiện tại), theo thứ tự bắt đầu.
export function pickUpcomingMemberships(list, current) {
  return list
    .filter((m) => m.status === "Active" && m.id !== current?.id && !isStarted(m))
    .sort((a, b) => toLocalDate(a.startDate) - toLocalDate(b.startDate));
}
