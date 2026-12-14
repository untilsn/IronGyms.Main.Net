import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import {
  formatDayLong,
  formatTimeRange,
  toVnDateKey,
} from "@/utils/scheduleTime";

function CancelForm({ schedule, isSubmitting, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  return (
    <div className="space-y-5">
      <div className="rounded-field bg-base-300 p-4">
        <p className="font-display text-lg font-bold tracking-wide">
          {formatTimeRange(schedule.startTime, schedule.endTime)}
        </p>
        <p className="text-sm text-base-content/60 capitalize">
          {formatDayLong(toVnDateKey(schedule.startTime))}
        </p>
        <p className="mt-1 text-sm">Hội viên {schedule.memberName}</p>
      </div>

      <p className="flex items-start gap-2 rounded-field border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
        Khi huỷ buổi của mình, hội viên luôn được hoàn lại buổi tập.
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

export default function TrainerCancelDialog({
  schedule,
  onClose,
  isSubmitting,
  onConfirm,
}) {
  return (
    <Modal open={Boolean(schedule)} onClose={onClose} title="Huỷ buổi dạy">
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
