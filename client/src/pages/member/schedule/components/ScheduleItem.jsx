import { MessageSquareText, UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  canCancelSchedule,
  getDisplayStatus,
  SCHEDULE_STATUS,
} from "@/utils/scheduleStatus";
import {
  formatDayLong,
  formatDayMonth,
  formatTimeRange,
  toVnDateKey,
} from "@/utils/scheduleTime";

export default function ScheduleItem({ schedule, onCancel }) {
  const dateKey = toVnDateKey(schedule.startTime);
  const displayStatus = getDisplayStatus(schedule);
  const cancellable = canCancelSchedule(schedule);
  const [day, month] = formatDayMonth(dateKey).split("/");

  return (
    <li className="flex gap-4 rounded-box border border-base-content/10 bg-base-100/40 p-4">
      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-field bg-base-300">
        <span className="font-display text-2xl leading-none font-black">
          {day}
        </span>
        <span className="mt-0.5 text-[11px] text-base-content/50">
          Tháng {month}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-lg font-bold tracking-wide">
            {formatTimeRange(schedule.startTime, schedule.endTime)}
          </p>
          <StatusBadge
            config={SCHEDULE_STATUS[displayStatus]}
            fallback={displayStatus}
          />
        </div>

        <p className="text-sm text-base-content/60 capitalize">
          {formatDayLong(dateKey)}
        </p>

        <p className="mt-2 flex items-center gap-1.5 text-sm">
          <UserRound size={14} className="shrink-0 text-primary" />
          <span className="truncate">PT {schedule.trainerName}</span>
        </p>

        {schedule.notes && (
          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-base-content/50">
            <MessageSquareText size={12} className="mt-0.5 shrink-0" />
            <span className="break-words">{schedule.notes}</span>
          </p>
        )}

        {schedule.cancelReason && (
          <p className="mt-1.5 text-xs text-base-content/40">
            Lý do huỷ: {schedule.cancelReason}
          </p>
        )}
      </div>

      {cancellable && (
        <div className="shrink-0 self-start">
          <Button
            variant="ghost"
            size="xs"
            fullWidth={false}
            onClick={() => onCancel(schedule)}
            className="rounded-md text-error hover:bg-error/10"
          >
            Huỷ buổi
          </Button>
        </div>
      )}
    </li>
  );
}
