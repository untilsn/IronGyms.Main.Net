import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/utils/cn";
import {
  formatDayLong,
  formatTimeRange,
  isFreeCancel,
  SCHEDULE_RULES,
  toVnDateKey,
} from "@/utils/scheduleTime";

function CancelForm({ schedule, isSubmitting, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  // Backend là nơi quyết định cuối cùng (theo giờ server); đây chỉ là gợi ý để người dùng biết trước hậu quả.
  const free = isFreeCancel(schedule.startTime);
  const Icon = free ? CheckCircle2 : AlertTriangle;

  return (
    <div className="space-y-5">
      <div className="rounded-field bg-base-300 p-4">
        <p className="font-display text-lg font-bold tracking-wide">
          {formatTimeRange(schedule.startTime, schedule.endTime)}
        </p>
        <p className="text-sm text-base-content/60 capitalize">
          {formatDayLong(toVnDateKey(schedule.startTime))}
        </p>
        <p className="mt-1 text-sm">PT {schedule.trainerName}</p>
      </div>

      <p
        className={cn(
          "flex items-start gap-2 rounded-field border px-4 py-3 text-sm",
          free
            ? "border-success/30 bg-success/10 text-success"
            : "border-warning/30 bg-warning/10 text-warning",
        )}
      >
        <Icon size={16} className="mt-0.5 shrink-0" />
        {free
          ? "Huỷ miễn phí: buổi này sẽ được hoàn lại vào gói tập của bạn."
          : `Còn dưới ${SCHEDULE_RULES.freeCancelHours} giờ nữa là tới giờ tập. Nếu huỷ bây giờ, bạn sẽ MẤT buổi này.`}
      </p>

      <Textarea
        label="Lý do (không bắt buộc)"
        rows={3}
        maxLength={500}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Vd: Bận đột xuất"
      />

      <div className="flex gap-3">
        <Button
          variant="outline"
          fullWidth
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-lg"
        >
          Giữ lịch
        </Button>
        <Button
          variant="error"
          fullWidth
          loading={isSubmitting}
          onClick={() => onConfirm(reason.trim() || undefined)}
          className="rounded-lg"
        >
          Xác nhận huỷ
        </Button>
      </div>
    </div>
  );
}

export default function CancelScheduleDialog({
  schedule,
  onClose,
  isSubmitting,
  onConfirm,
}) {
  return (
    <Modal open={Boolean(schedule)} onClose={onClose} title="Huỷ buổi tập">
      {/* key theo buổi: mở buổi khác thì ô lý do tự reset */}
      {schedule && (
        <CancelForm
          key={schedule.id}
          schedule={schedule}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Modal>
  );
}
