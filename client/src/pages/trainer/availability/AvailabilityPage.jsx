import { Clock, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import DashboardCard from "@/components/account/DashboardCard";
import Button from "@/components/ui/Button";
import {
  useMyAvailability,
  useReplaceMyAvailability,
} from "@/hooks/useTrainers";
import { cn } from "@/utils/cn";
import {
  fieldBaseClass,
  fieldErrorClass,
  fieldNormalClass,
} from "@/utils/fieldStyles";

// Thứ hai đầu tuần (khớp cách backend sắp xếp). key = tên enum DayOfWeek mà API trả/nhận.
const DAYS = [
  { key: "Monday", label: "Thứ hai" },
  { key: "Tuesday", label: "Thứ ba" },
  { key: "Wednesday", label: "Thứ tư" },
  { key: "Thursday", label: "Thứ năm" },
  { key: "Friday", label: "Thứ sáu" },
  { key: "Saturday", label: "Thứ bảy" },
  { key: "Sunday", label: "Chủ nhật" },
];
const KEY_BY_INDEX = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

// Khớp ScheduleRules.SlotMinutes ở backend: mỗi khung giờ dài ít nhất 60 phút.
const MIN_MINUTES = 60;

const pad = (n) => String(n).padStart(2, "0");
const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const toHHmm = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

const byStart = (a, b) => toMinutes(a.start) - toMinutes(b.start);

// API (mảng phẳng) -> { Monday: [{ start, end }], ... }
function toWeek(items) {
  const week = Object.fromEntries(DAYS.map((d) => [d.key, []]));
  for (const it of items) {
    const key =
      typeof it.dayOfWeek === "number" ? KEY_BY_INDEX[it.dayOfWeek] : it.dayOfWeek;
    week[key]?.push({
      start: it.startTime.slice(0, 5),
      end: it.endTime.slice(0, 5),
    });
  }
  for (const key of Object.keys(week)) week[key].sort(byStart);
  return week;
}

// { Monday: [...] } -> mảng phẳng gửi lên API, đã sắp xếp để so sánh "có thay đổi" ổn định.
function toPayload(week) {
  return DAYS.flatMap(({ key }) =>
    week[key]
      .filter((r) => r.start && r.end)
      .sort(byStart)
      .map((r) => ({ dayOfWeek: key, startTime: r.start, endTime: r.end })),
  );
}

// Cùng các luật với backend để báo lỗi ngay, không phải chờ request thất bại.
function validate(week) {
  const errors = {};
  for (const { key } of DAYS) {
    const ranges = week[key];
    if (ranges.some((r) => !r.start || !r.end)) {
      errors[key] = "Vui lòng nhập đủ giờ bắt đầu và giờ kết thúc.";
      continue;
    }
    if (ranges.some((r) => toMinutes(r.end) <= toMinutes(r.start))) {
      errors[key] = "Giờ kết thúc phải sau giờ bắt đầu.";
      continue;
    }
    if (ranges.some((r) => toMinutes(r.end) - toMinutes(r.start) < MIN_MINUTES)) {
      errors[key] = `Mỗi khung giờ phải dài ít nhất ${MIN_MINUTES} phút.`;
      continue;
    }
    const sorted = [...ranges].sort(byStart);
    for (let i = 1; i < sorted.length; i++) {
      if (toMinutes(sorted[i].start) < toMinutes(sorted[i - 1].end)) {
        errors[key] = "Các khung giờ trong cùng một ngày không được chồng nhau.";
        break;
      }
    }
  }
  return errors;
}

// Khung giờ mới: nối tiếp khung cuối của ngày, mặc định dài 2 giờ.
function nextRange(ranges) {
  if (ranges.length === 0) return { start: "06:00", end: "10:00" };
  const lastEnd = Math.max(...ranges.map((r) => toMinutes(r.end || "00:00")));
  return { start: toHHmm(lastEnd), end: toHHmm(Math.min(lastEnd + 120, 23 * 60 + 59)) };
}

const timeInputClass = (hasError) =>
  cn(fieldBaseClass, hasError ? fieldErrorClass : fieldNormalClass, "w-auto");

function AvailabilityEditor({ initial }) {
  const save = useReplaceMyAvailability();
  const [week, setWeek] = useState(() => toWeek(initial));
  const [baseline, setBaseline] = useState(() =>
    JSON.stringify(toPayload(toWeek(initial))),
  );
  const [showErrors, setShowErrors] = useState(false);

  const errors = validate(week);
  const hasErrors = Object.keys(errors).length > 0;
  const payload = toPayload(week);
  const dirty = JSON.stringify(payload) !== baseline;
  const totalHours = payload.reduce(
    (sum, r) => sum + (toMinutes(r.endTime) - toMinutes(r.startTime)) / 60,
    0,
  );

  const updateRange = (day, index, patch) =>
    setWeek((w) => ({
      ...w,
      [day]: w[day].map((r, i) => (i === index ? { ...r, ...patch } : r)),
    }));
  const addRange = (day) =>
    setWeek((w) => ({ ...w, [day]: [...w[day], nextRange(w[day])] }));
  const removeRange = (day, index) =>
    setWeek((w) => ({ ...w, [day]: w[day].filter((_, i) => i !== index) }));

  const handleSave = () => {
    setShowErrors(true);
    if (hasErrors) return;
    save.mutate(payload, {
      onSuccess: () => {
        setBaseline(JSON.stringify(payload));
        setShowErrors(false);
      },
    });
  };

  return (
    <DashboardCard title="Giờ rảnh trong tuần" icon={Clock}>
      <ul className="divide-y divide-base-content/10">
        {DAYS.map(({ key, label }) => {
          const ranges = week[key];
          const error = showErrors ? errors[key] : undefined;
          return (
            <li
              key={key}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
            >
              <p className="w-28 shrink-0 pt-2 font-display text-sm font-bold tracking-wide uppercase">
                {label}
              </p>

              <div className="min-w-0 flex-1 space-y-2">
                {ranges.length === 0 && (
                  <p className="pt-2 text-sm text-base-content/40">Nghỉ</p>
                )}

                {ranges.map((r, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${label}: giờ bắt đầu`}
                      value={r.start}
                      onChange={(e) => updateRange(key, i, { start: e.target.value })}
                      className={timeInputClass(Boolean(error))}
                    />
                    <span className="text-base-content/40">–</span>
                    <input
                      type="time"
                      aria-label={`${label}: giờ kết thúc`}
                      value={r.end}
                      onChange={(e) => updateRange(key, i, { end: e.target.value })}
                      className={timeInputClass(Boolean(error))}
                    />
                    <button
                      type="button"
                      aria-label={`Xoá khung giờ ${label}`}
                      onClick={() => removeRange(key, i)}
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-base-content/50 outline-none transition-colors hover:bg-error/10 hover:text-error focus-visible:ring-2 focus-visible:ring-error/40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                {error && <p className="text-xs text-error">{error}</p>}
              </div>

              <Button
                variant="ghost"
                size="xs"
                fullWidth={false}
                leftIcon={<Plus size={14} />}
                onClick={() => addRange(key)}
                className="self-start rounded-md"
              >
                Thêm khung giờ
              </Button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-base-content/10 pt-5">
        <p className="text-sm text-base-content/60">
          Tổng cộng <span className="font-semibold text-base-content">{totalHours}</span> giờ/tuần
        </p>
        <Button
          fullWidth={false}
          loading={save.isPending}
          disabled={!dirty}
          onClick={handleSave}
          className="rounded-lg"
        >
          Lưu thay đổi
        </Button>
      </div>
    </DashboardCard>
  );
}

export default function AvailabilityPage() {
  const { data, isLoading, isError, refetch } = useMyAvailability();

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Huấn luyện
        </p>
        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Giờ rảnh
        </h1>
        <p className="mt-2 text-sm text-base-content/60">
          Chọn các khung giờ bạn nhận lịch mỗi tuần. Hội viên chỉ đặt được trong
          những giờ này. Thay đổi không ảnh hưởng các buổi đã được đặt, chỉ áp dụng
          cho giờ trống từ nay về sau.
        </p>
      </div>

      {isLoading ? (
        <div className="h-96 animate-pulse rounded-box bg-base-200" />
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
          <p className="text-sm text-error">Không tải được giờ rảnh.</p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <AvailabilityEditor initial={data ?? []} />
      )}
    </div>
  );
}
