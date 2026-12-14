import { useState } from "react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/utils/cn";
import { canCompleteSchedule } from "@/utils/scheduleStatus";
import {
  formatDayLong,
  formatTimeRange,
  isFreeCancel,
  SCHEDULE_RULES,
  toVnDateKey,
} from "@/utils/scheduleTime";

// value gửi lên backend: undefined = theo quy tắc 12 giờ, true = ép hoàn buổi, false = ép tính mất buổi.
const REFUND_OPTIONS = [
  {
    key: "auto",
    value: undefined,
    label: "Theo quy tắc",
    describe: (free) =>
      free
        ? `Còn từ ${SCHEDULE_RULES.freeCancelHours} giờ trở lên: hoàn lại buổi.`
        : `Còn dưới ${SCHEDULE_RULES.freeCancelHours} giờ: hội viên mất buổi.`,
  },
  {
    key: "refund",
    value: true,
    label: "Hoàn buổi",
    describe: () => "Trả lại buổi PT cho hội viên (vd lỗi do phòng tập).",
  },
  {
    key: "charge",
    value: false,
    label: "Tính mất buổi",
    describe: () => "Buổi vẫn bị tính là đã dùng (huỷ muộn).",
  },
];

function CancelForm({ schedule, isSubmitting, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const [refundKey, setRefundKey] = useState("auto");
  // Backend là nơi quyết định cuối cùng (theo giờ server); đây chỉ là gợi ý để biết trước hậu quả.
  const free = isFreeCancel(schedule.startTime);
  // Booked + đã tới giờ bắt đầu = buổi đang/đã diễn ra.
  const started = canCompleteSchedule(schedule);

  return (
    <div className="space-y-5">
      <div className="rounded-field bg-base-300 p-4">
        <p className="font-display text-lg font-bold tracking-wide">
          {formatTimeRange(schedule.startTime, schedule.endTime)}
        </p>
        <p className="text-sm text-base-content/60 capitalize">
          {formatDayLong(toVnDateKey(schedule.startTime))}
        </p>
        <p className="mt-1 text-sm">
          {schedule.memberName} · PT {schedule.trainerName}
        </p>
      </div>

      {started && (
        <p className="rounded-field border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          Buổi này đã bắt đầu. Nhân viên vẫn huỷ được để xử lý ngoại lệ.
        </p>
      )}

      <fieldset className="space-y-2">
        <legend className="mb-1.5 text-sm text-base-content/80">
          Buổi PT của hội viên
        </legend>
        {REFUND_OPTIONS.map((opt) => (
          <label
            key={opt.key}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-field border px-4 py-3 transition-colors",
              refundKey === opt.key
                ? "border-primary bg-primary/5"
                : "border-base-content/10 hover:border-base-content/30",
            )}
          >
            <input
              type="radio"
              name="refund"
              value={opt.key}
              checked={refundKey === opt.key}
              onChange={() => setRefundKey(opt.key)}
              className="mt-1 accent-[var(--color-primary)]"
            />
            <span>
              <span className="block text-sm font-medium">{opt.label}</span>
              <span className="block text-xs text-base-content/55">
                {opt.describe(free)}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <Textarea
        label="Lý do (không bắt buộc, hội viên sẽ thấy)"
        rows={3}
        maxLength={500}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Vd: PT nghỉ đột xuất"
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
          onClick={() =>
            onConfirm({
              reason: reason.trim() || undefined,
              refund: REFUND_OPTIONS.find((o) => o.key === refundKey).value,
            })
          }
          className="rounded-lg"
        >
          Xác nhận huỷ
        </Button>
      </div>
    </div>
  );
}

export default function AdminCancelScheduleDialog({
  schedule,
  onClose,
  isSubmitting,
  onConfirm,
}) {
  return (
    <Modal open={Boolean(schedule)} onClose={onClose} title="Huỷ buổi tập">
      {/* key theo buổi: mở buổi khác thì form tự reset */}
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
