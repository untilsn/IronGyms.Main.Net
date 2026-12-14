import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

import DashboardCard, { CardEmpty } from "@/components/account/DashboardCard";
import Button from "@/components/ui/Button";
import {
  useCancelSchedule,
  useCompleteSchedule,
  useNoShowSchedule,
  useTrainerSchedules,
} from "@/hooks/useSchedules";
import {
  addDays,
  formatDayLong,
  formatDayMonth,
  startOfWeek,
  todayVnKey,
  toVnDateKey,
} from "@/utils/scheduleTime";

import TrainerCancelDialog from "./components/TrainerCancelDialog";
import TrainerScheduleItem from "./components/TrainerScheduleItem";
import { useConfirm } from "@/hooks/useConfirm";

// Gom theo ngày VN, trong ngày sắp theo giờ bắt đầu.
function groupByDay(schedules) {
  const sorted = [...schedules].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime),
  );
  const groups = new Map();
  for (const s of sorted) {
    const key = toVnDateKey(s.startTime);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.entries()];
}

export default function TrainerSchedulePage() {
  const confirm = useConfirm();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayVnKey()));
  const [cancelTarget, setCancelTarget] = useState(null);

  const weekEnd = addDays(weekStart, 6);
  const params = useMemo(
    () => ({ from: weekStart, to: weekEnd }),
    [weekStart, weekEnd],
  );
  const isThisWeek = weekStart === startOfWeek(todayVnKey());

  const {
    data: schedules = [],
    isLoading,
    isError,
    refetch,
  } = useTrainerSchedules(params);
  const complete = useCompleteSchedule();
  const noShow = useNoShowSchedule();
  const cancel = useCancelSchedule();

  const groups = useMemo(() => groupByDay(schedules), [schedules]);
  // Khoá các nút của đúng buổi đang xử lý để tránh bấm 2 lần.
  const busyId =
    (complete.isPending && complete.variables) ||
    (noShow.isPending && noShow.variables) ||
    null;

  const handleNoShow = async (schedule) => {
    const ok = await confirm({
      title: "Đánh dấu vắng mặt?",
      description: `Hội viên ${schedule.memberName} sẽ bị trừ buổi tập này và không được hoàn lại.`,
      confirmText: "Đánh dấu vắng mặt",
      variant: "danger",
    });
    if (ok) noShow.mutate(schedule.id);
  };

  const handleConfirmCancel = (reason) =>
    cancel.mutate(
      { id: cancelTarget.id, reason },
      { onSuccess: () => setCancelTarget(null) },
    );

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Huấn luyện
        </p>
        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Lịch dạy
        </h1>
        <p className="mt-2 text-sm text-base-content/60">
          Các buổi tập hội viên đã đặt với bạn. Đánh dấu hoàn thành hoặc vắng
          mặt sau khi buổi tập diễn ra.
        </p>
      </div>

      <DashboardCard title="Lịch theo tuần" icon={CalendarCheck}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">
            {formatDayMonth(weekStart)} – {formatDayMonth(weekEnd)}
            {isThisWeek && (
              <span className="ml-2 text-xs text-primary">(tuần này)</span>
            )}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              fullWidth={false}
              aria-label="Tuần trước"
              onClick={() => setWeekStart((w) => addDays(w, -7))}
              className="rounded-md"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="xs"
              fullWidth={false}
              disabled={isThisWeek}
              onClick={() => setWeekStart(startOfWeek(todayVnKey()))}
              className="rounded-md"
            >
              Tuần này
            </Button>
            <Button
              variant="outline"
              size="xs"
              fullWidth={false}
              aria-label="Tuần sau"
              onClick={() => setWeekStart((w) => addDays(w, 7))}
              className="rounded-md"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-box bg-base-300" />
            <div className="h-24 animate-pulse rounded-box bg-base-300" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-error">Không tải được lịch dạy.</p>
            <Button
              size="sm"
              variant="outline"
              fullWidth={false}
              onClick={() => refetch()}
              className="rounded-lg"
            >
              Thử lại
            </Button>
          </div>
        ) : groups.length === 0 ? (
          <CardEmpty
            icon={CalendarCheck}
            text="Tuần này chưa có buổi tập nào được đặt."
          />
        ) : (
          <div className="space-y-6">
            {groups.map(([dateKey, items]) => (
              <section key={dateKey}>
                <h3 className="mb-2 text-xs font-bold tracking-widest text-base-content/50 uppercase">
                  {formatDayLong(dateKey)}
                </h3>
                <ul className="space-y-3">
                  {items.map((schedule) => (
                    <TrainerScheduleItem
                      key={schedule.id}
                      schedule={schedule}
                      busy={busyId === schedule.id}
                      onComplete={(s) => complete.mutate(s.id)}
                      onNoShow={handleNoShow}
                      onCancel={setCancelTarget}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </DashboardCard>

      <TrainerCancelDialog
        schedule={cancelTarget}
        onClose={() => setCancelTarget(null)}
        isSubmitting={cancel.isPending}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
