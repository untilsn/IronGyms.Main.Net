import { CircleCheck, UserX, XCircle } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Pill from "@/components/ui/Pill";
import { formatDateTime } from "@/utils/formatDateTime";
import { canCompleteSchedule, canMarkNoShow } from "@/utils/scheduleStatus";
import {
  formatDayLong,
  formatTimeRange,
  toVnDateKey,
} from "@/utils/scheduleTime";

import { canAdminCancel, getScheduleStatusCfg } from "./scheduleColumns";

function Person({ label, name, sub, avatarUrl }) {
  return (
    <div className="flex items-center gap-3 rounded-field bg-base-300 p-3">
      <Avatar src={avatarUrl} name={name} className="size-10 text-base" />
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-widest text-base-content/50 uppercase">
          {label}
        </p>
        <p className="truncate font-medium">{name}</p>
        {sub && (
          <p className="truncate text-xs text-base-content/50">{sub}</p>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="shrink-0 text-base-content/50">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  );
}

export default function ScheduleDetailModal({
  schedule,
  busy,
  onClose,
  onComplete,
  onNoShow,
  onCancel,
}) {
  const s = schedule;

  return (
    <Modal
      open={Boolean(s)}
      onClose={onClose}
      title="Chi tiết buổi tập"
      className="max-w-lg"
    >
      {s && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-bold tracking-wide tabular-nums">
                {formatTimeRange(s.startTime, s.endTime)}
              </p>
              <p className="text-sm text-base-content/60 capitalize">
                {formatDayLong(toVnDateKey(s.startTime))}
              </p>
            </div>
            <Pill cfg={getScheduleStatusCfg(s)} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Person
              label="Hội viên"
              name={s.memberName}
              sub={s.memberPhone || s.memberEmail}
              avatarUrl={s.memberAvatarUrl}
            />
            <Person
              label="Huấn luyện viên"
              name={s.trainerName}
              avatarUrl={s.trainerAvatarUrl}
            />
          </div>

          <dl className="divide-y divide-base-content/10 border-y border-base-content/10">
            <Row label="Gói tập">{s.planName}</Row>
            {s.ptSessionsTotal > 0 && (
              <Row label="Buổi PT đã dùng">
                {s.ptSessionsUsed}/{s.ptSessionsTotal} buổi
              </Row>
            )}
            {s.notes && <Row label="Ghi chú của hội viên">{s.notes}</Row>}
            {s.cancelReason && <Row label="Lý do huỷ">{s.cancelReason}</Row>}
            <Row label="Đặt lúc">{formatDateTime(s.createdAt)}</Row>
            {s.updatedAt && (
              <Row label="Cập nhật lúc">{formatDateTime(s.updatedAt)}</Row>
            )}
          </dl>

          {(canCompleteSchedule(s) || canMarkNoShow(s) || canAdminCancel(s)) && (
            <div className="flex flex-wrap gap-3">
              {canCompleteSchedule(s) && (
                <Button
                  size="sm"
                  fullWidth={false}
                  leftIcon={<CircleCheck size={14} />}
                  disabled={busy}
                  onClick={() => onComplete(s)}
                  className="rounded-lg"
                >
                  Hoàn thành
                </Button>
              )}
              {canMarkNoShow(s) && (
                <Button
                  size="sm"
                  variant="outline"
                  fullWidth={false}
                  leftIcon={<UserX size={14} />}
                  disabled={busy}
                  onClick={() => onNoShow(s)}
                  className="rounded-lg"
                >
                  Vắng mặt
                </Button>
              )}
              {canAdminCancel(s) && (
                <Button
                  size="sm"
                  variant="ghost"
                  fullWidth={false}
                  leftIcon={<XCircle size={14} />}
                  disabled={busy}
                  onClick={() => onCancel(s)}
                  className="rounded-lg text-error hover:bg-error/10"
                >
                  Huỷ buổi
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
