import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useTrainerSlots } from "@/hooks/useTrainers";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";
import {
  addDays,
  diffDays,
  formatDayMonth,
  formatTime,
  SCHEDULE_RULES,
  startOfWeek,
  todayVnKey,
  toIso,
  toVnDateKey,
  weekDays,
} from "@/utils/scheduleTime";

// Chỉ dùng cho hiển thị: dateKey dạng "YYYY-MM-DD" (ngày VN) nên đọc thứ bằng UTC để không lệch theo múi giờ trình duyệt.
const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const WEEKDAY_LONG = [
  "Chủ nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];
const weekdayIndex = (key) => new Date(`${key}T00:00:00Z`).getUTCDay();
const dayNumber = (key) => Number(key.slice(8, 10));

function WeekNavButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-lg border border-base-content/15 outline-none transition-colors hover:border-primary/60 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-base-content/15 disabled:hover:text-inherit"
    >
      {children}
    </button>
  );
}

function DayButton({
  dayKey,
  active,
  disabled,
  isToday,
  hasAvailable,
  selectedCount,
  onClick,
}) {
  const idx = weekdayIndex(dayKey);

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      aria-current={isToday ? "date" : undefined}
      aria-label={`${WEEKDAY_LONG[idx]}, ${formatDayMonth(dayKey)}`}
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center gap-1 rounded-xl border py-2.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
        active
          ? "cursor-pointer border-primary bg-primary text-primary-content"
          : disabled
            ? "cursor-not-allowed border-base-content/5 bg-base-200/40 text-base-content/25"
            : cn(
                "cursor-pointer bg-base-200 hover:border-primary/60",
                isToday ? "border-primary/40" : "border-base-content/10",
              ),
      )}
    >
      <span
        className={cn(
          "text-xs",
          active ? "text-primary-content/80" : "text-base-content/50",
          disabled && "text-inherit",
        )}
      >
        {WEEKDAY_SHORT[idx]}
      </span>
      <span className="font-display text-lg leading-none font-bold">
        {dayNumber(dayKey)}
      </span>
      {/* Chấm = ngày còn khung giờ trống. Luôn giữ chỗ để các ô cao bằng nhau. */}
      <span
        className={cn(
          "size-1.5 rounded-full",
          hasAvailable
            ? active
              ? "bg-primary-content"
              : "bg-primary"
            : "bg-transparent",
        )}
      />
      {selectedCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid min-w-4.5 place-items-center rounded-full bg-base-content px-1 text-[10px] leading-4.5 font-bold text-base-100">
          {selectedCount}
        </span>
      )}
    </button>
  );
}

function SlotButton({ slot, selected, onToggle }) {
  const iso = toIso(slot.startTime);
  // Slot đang được chọn mà vừa hết chỗ (refetch) vẫn phải bỏ chọn được.
  const disabled = !slot.isAvailable && !selected;

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={() => onToggle(iso)}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-xl border px-3 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
        selected
          ? "cursor-pointer border-primary bg-primary text-primary-content"
          : disabled
            ? "cursor-not-allowed border-base-content/5 bg-base-200/40 text-base-content/30"
            : "cursor-pointer border-base-content/10 bg-base-200 hover:border-primary/60",
      )}
    >
      <span className="text-base font-bold tabular-nums">
        {formatTime(slot.startTime)}
      </span>
      <span
        className={cn(
          "text-xs",
          selected
            ? "text-primary-content/80"
            : disabled
              ? "text-inherit"
              : "text-base-content/60",
        )}
      >
        {selected ? "Đã chọn" : slot.isAvailable ? "Còn trống" : "Hết chỗ"}
      </span>
    </button>
  );
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-base-content/50">
      <li className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-primary" />
        Ngày còn giờ trống
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-3 rounded bg-primary" />
        Đã chọn
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-3 rounded border border-base-content/5 bg-base-200/40" />
        Hết chỗ / không đặt được
      </li>
    </ul>
  );
}

function PickerSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-base-300" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-base-300" />
        ))}
      </div>
    </div>
  );
}

export default function WeekSlotPicker({
  trainerId,
  trainer, // optional: { fullName, avatarUrl, specialization }
  remaining, // optional: tổng số buổi PT còn lại
  weekStart,
  onWeekChange,
  selected,
  onToggle,
  onViewSummary, // optional: mặc định cuộn tới #booking-summary
}) {
  const today = todayVnKey();
  const days = useMemo(() => weekDays(weekStart), [weekStart]);
  const [pickedDay, setPickedDay] = useState(null);

  const {
    data: slots = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useTrainerSlots(trainerId, days[0], days[6]);

  // Nhóm slot theo NGÀY GIỜ VN (không dùng ngày của trình duyệt).
  const slotsByDay = useMemo(() => {
    const map = new Map();
    for (const slot of slots) {
      const key = toVnDateKey(slot.startTime);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(slot);
    }
    return map;
  }, [slots]);

  // Số buổi đã chọn theo từng ngày (lựa chọn giữ qua các tuần nên chỉ đếm các ngày đang hiển thị).
  const selectedByDay = useMemo(() => {
    const map = new Map();
    for (const iso of selected) {
      const key = toVnDateKey(iso);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [selected]);

  const dayInfo = (key) => {
    const daySlots = slotsByDay.get(key) ?? [];
    return {
      daySlots,
      hasAvailable: daySlots.some((s) => s.isAvailable),
      // Ngày đã qua hoặc PT không làm việc: khoá. Ngày còn lịch nhưng hết chỗ vẫn xem được.
      disabled: key < today || daySlots.length === 0,
    };
  };

  // Ngày mặc định: ngày gần nhất còn giờ trống (từ hôm nay trở đi), sau đó mới tới ngày chỉ có giờ đã đầy.
  const defaultDay =
    days.find((k) => k >= today && dayInfo(k).hasAvailable) ??
    days.find((k) => !dayInfo(k).disabled) ??
    null;

  const pickedValid =
    pickedDay && days.includes(pickedDay) && !dayInfo(pickedDay).disabled;
  const activeDay = pickedValid ? pickedDay : defaultDay;
  const activeSlots = activeDay ? dayInfo(activeDay).daySlots : [];

  // Thời lượng suy ra từ slot (nếu API trả endTime); không có thì ẩn dòng này.
  const firstSlot = activeSlots[0];
  const durationMin = firstSlot?.endTime
    ? Math.round(
        (new Date(firstSlot.endTime) - new Date(firstSlot.startTime)) / 60000,
      )
    : NaN;

  const canPrev = weekStart > startOfWeek(today);
  // Không cho sang tuần mà ngày đầu tuần đã vượt giới hạn đặt xa tối đa.
  const canNext =
    diffDays(addDays(weekStart, 7), today) <= SCHEDULE_RULES.maxDaysAhead;

  const handleViewSummary =
    onViewSummary ??
    (() =>
      document
        .getElementById("booking-summary")
        ?.scrollIntoView({ behavior: "smooth", block: "center" }));

  return (
    <div className="space-y-5">
      {/* 1. PT đang chọn + quota */}
      {(trainer || remaining != null) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {trainer && (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar
                src={getImageUrl(trainer.avatarUrl)}
                name={trainer.fullName}
                className="size-11 text-base"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-widest text-base-content/50 uppercase">
                  Đặt lịch huấn luyện viên
                </p>
                <p className="truncate font-display text-base font-bold tracking-wide uppercase">
                  {trainer.fullName}
                </p>
              </div>
            </div>
          )}
          {remaining != null && (
            <p className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Còn {remaining} buổi PT
            </p>
          )}
        </div>
      )}

      {/* 2. Chọn ngày trong tuần */}
      <div
        className={cn(
          trainer || remaining != null
            ? "border-t border-base-content/10 pt-5"
            : "",
        )}
      >
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Chọn ngày tập</h3>
            <p className="text-sm text-base-content/60">
              Chọn một ngày để xem những khung giờ còn trống.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <WeekNavButton
              label="Tuần trước"
              disabled={!canPrev}
              onClick={() => onWeekChange(addDays(weekStart, -7))}
            >
              <ChevronLeft size={16} />
            </WeekNavButton>
            <p className="min-w-24 text-center text-xs font-semibold tabular-nums sm:min-w-32">
              {formatDayMonth(days[0])} – {formatDayMonth(days[6])}
              <span className="text-base-content/40">
                /{days[6].slice(0, 4)}
              </span>
            </p>
            <WeekNavButton
              label="Tuần sau"
              disabled={!canNext}
              onClick={() => onWeekChange(addDays(weekStart, 7))}
            >
              <ChevronRight size={16} />
            </WeekNavButton>
          </div>
        </div>

        {isLoading ? (
          <PickerSkeleton />
        ) : isError ? (
          <div className="py-8 text-center">
            <p className="mb-3 text-sm text-error">Không tải được khung giờ.</p>
            <Button
              variant="outline"
              size="sm"
              fullWidth={false}
              onClick={() => refetch()}
              className="rounded-lg"
            >
              Thử lại
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "space-y-5 transition-opacity",
              isFetching && "opacity-60",
            )}
          >
            <div className="grid grid-cols-7 gap-1.5 pt-1.5 sm:gap-2">
              {days.map((key) => {
                const info = dayInfo(key);
                return (
                  <DayButton
                    key={key}
                    dayKey={key}
                    active={key === activeDay}
                    disabled={info.disabled}
                    isToday={key === today}
                    hasAvailable={info.hasAvailable}
                    selectedCount={selectedByDay.get(key) ?? 0}
                    onClick={() => setPickedDay(key)}
                  />
                );
              })}
            </div>

            {/* 3. Khung giờ của ngày đang chọn */}
            <div className="border-t border-base-content/10 pt-5">
              {activeDay ? (
                <>
                  <h4 className="font-display text-base font-bold">
                    {WEEKDAY_LONG[weekdayIndex(activeDay)]},{" "}
                    {formatDayMonth(activeDay)}
                  </h4>
                  {Number.isFinite(durationMin) && durationMin > 0 && (
                    <p className="mt-0.5 text-sm text-base-content/60">
                      Thời lượng mỗi buổi: {durationMin} phút
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {activeSlots.map((slot) => (
                      <SlotButton
                        key={slot.startTime}
                        slot={slot}
                        selected={selected.has(toIso(slot.startTime))}
                        onToggle={onToggle}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p className="py-6 text-center text-sm text-base-content/50">
                  Tuần này huấn luyện viên chưa có khung giờ nào. Hãy chuyển
                  sang tuần khác.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Tổng hợp nhanh */}
      <div className="flex items-center justify-between gap-4 border-t border-base-content/10 pt-5">
        <div>
          <p className="text-xs text-base-content/50">Đã chọn</p>
          <p className="font-display text-xl font-bold">
            {selected.size} buổi tập
          </p>
        </div>
        <Button
          variant="outline"
          fullWidth={false}
          disabled={selected.size === 0}
          onClick={handleViewSummary}
          className="rounded-lg"
        >
          Xem lịch đã chọn
        </Button>
      </div>

      <Legend />
    </div>
  );
}
