// Mọi mốc giờ lịch PT backend trả về là UTC. Phòng tập ở Việt Nam nên việc hiển thị và nhóm theo ngày
// luôn dùng múi giờ Asia/Ho_Chi_Minh, KHÔNG phụ thuộc múi giờ của trình duyệt.
// Việt Nam không có giờ mùa hè nên cộng/trừ theo bội số 24 giờ luôn đúng.
export const VN_TZ = "Asia/Ho_Chi_Minh";

// Phải khớp ScheduleRules ở backend (Services/ScheduleRules.cs).
export const SCHEDULE_RULES = {
  minLeadHours: 2, // đặt trước tối thiểu
  freeCancelHours: 12, // huỷ từ mốc này trở lên thì hoàn buổi
  maxDaysAhead: 30, // đặt xa tối đa
  maxBookingsPerRequest: 60,
  maxRepeatWeeks: 4,
};

const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

// "en-CA" cho ra đúng dạng yyyy-MM-dd.
const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: VN_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VN_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// Ngày dạng key "yyyy-MM-dd" được dựng ở UTC 0h nên định dạng bằng timeZone UTC để không bị lệch ngày.
const weekdayShortFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "UTC",
  weekday: "short",
});

const dayLongFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "UTC",
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
});

const keyToUtcMs = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

// ---------- Ngày giờ VN (khoá "yyyy-MM-dd") ----------

export const toVnDateKey = (value) => dateKeyFormatter.format(new Date(value));
export const todayVnKey = () => toVnDateKey(Date.now());

export const addDays = (key, n) =>
  new Date(keyToUtcMs(key) + n * MS_PER_DAY).toISOString().slice(0, 10);

export const diffDays = (a, b) =>
  Math.round((keyToUtcMs(a) - keyToUtcMs(b)) / MS_PER_DAY);

// Tuần bắt đầu từ Thứ hai (khớp cách backend sắp xếp giờ rảnh).
export function startOfWeek(key) {
  const dow = new Date(keyToUtcMs(key)).getUTCDay(); // 0 = Chủ nhật
  return addDays(key, -((dow + 6) % 7));
}

export const weekDays = (weekStart) =>
  Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

// ---------- Mốc giờ (ISO UTC) ----------

// Chuẩn hoá về cùng 1 dạng ISO để làm khoá so sánh / gửi lên backend.
export const toIso = (value) => new Date(value).toISOString();

export const addWeeksIso = (iso, weeks) =>
  new Date(new Date(iso).getTime() + weeks * 7 * MS_PER_DAY).toISOString();

export const weekStartOfIso = (iso) => startOfWeek(toVnDateKey(iso));

export const hoursUntil = (iso) => (new Date(iso).getTime() - Date.now()) / MS_PER_HOUR;

// Khớp quy tắc backend: huỷ từ 12 giờ trước giờ tập trở lên là huỷ sớm (hoàn buổi).
export const isFreeCancel = (startIso) =>
  hoursUntil(startIso) >= SCHEDULE_RULES.freeCancelHours;

// ---------- Hiển thị ----------

export const formatTime = (iso) => timeFormatter.format(new Date(iso));

export const formatTimeRange = (startIso, endIso) =>
  `${formatTime(startIso)} – ${formatTime(endIso)}`;

export const weekdayShort = (key) =>
  weekdayShortFormatter.format(new Date(keyToUtcMs(key)));

export const formatDayLong = (key) =>
  dayLongFormatter.format(new Date(keyToUtcMs(key)));

// "2026-10-12" -> "12/10"
export const formatDayMonth = (key) => `${key.slice(8, 10)}/${key.slice(5, 7)}`;

// "2026-10-12" -> "12/10/2026". Dành cho DateOnly của backend (StartDate/EndDate của gói tập).
export const formatDateOnly = (value) => {
  const key = String(value).slice(0, 10);
  return `${key.slice(8, 10)}/${key.slice(5, 7)}/${key.slice(0, 4)}`;
};

// "Thứ 2 12/10 · 07:00"
export const formatSlotChip = (iso) => {
  const key = toVnDateKey(iso);
  return `${weekdayShort(key)} ${formatDayMonth(key)} · ${formatTime(iso)}`;
};
