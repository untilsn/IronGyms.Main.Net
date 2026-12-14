import { CircleCheck, Eye, UserX, XCircle } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  canCompleteSchedule,
  canMarkNoShow,
  getDisplayStatus,
  SCHEDULE_STATUS,
} from "@/utils/scheduleStatus";
import {
  formatDayLong,
  formatTimeRange,
  toVnDateKey,
} from "@/utils/scheduleTime";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-40";

export const getScheduleStatusCfg = (schedule) => {
  const key = getDisplayStatus(schedule);
  return (
    SCHEDULE_STATUS[key] ?? {
      label: key,
      className: "bg-base-300 text-base-content/70",
    }
  );
};

// Admin/Staff huỷ được mọi buổi đang Booked, kể cả buổi đã bắt đầu (backend cho phép để xử lý ngoại lệ).
export const canAdminCancel = (schedule) => schedule.status === "Booked";

// accessorKey của cột sắp xếp được phải trùng key sort mà AdminScheduleService hỗ trợ:
// startTime | memberName | trainerName | createdAt.
export const scheduleColumns = [
  {
    accessorKey: "startTime",
    header: "Giờ tập",
    sortDescFirst: true,
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="whitespace-nowrap">
          <p className="font-medium tabular-nums">
            {formatTimeRange(s.startTime, s.endTime)}
          </p>
          <p className="text-xs text-base-content/45 capitalize">
            {formatDayLong(toVnDateKey(s.startTime))}
          </p>
        </div>
      );
    },
  },
  {
    accessorKey: "memberName",
    header: "Hội viên",
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar src={s.memberAvatarUrl} name={s.memberName} />
          <div className="min-w-0">
            <p className="font-medium">{s.memberName}</p>
            <p className="truncate text-xs text-base-content/45">
              {s.memberPhone || s.memberEmail}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "trainerName",
    header: "Huấn luyện viên",
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar src={s.trainerAvatarUrl} name={s.trainerName} />
          <span className="font-medium">{s.trainerName}</span>
        </div>
      );
    },
  },
  {
    id: "plan",
    header: "Gói",
    enableSorting: false,
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div>
          <p className="font-medium">{s.planName}</p>
          {s.ptSessionsTotal > 0 && (
            <p className="mt-0.5 text-xs text-base-content/45">
              PT {s.ptSessionsUsed}/{s.ptSessionsTotal} buổi
            </p>
          )}
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getScheduleStatusCfg(row.original)} />,
  },
  {
    id: "actions",
    header: () => <div className="w-full text-center">Thao tác</div>,
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onComplete, onNoShow, onCancel, busy } =
        table.options.meta;
      const s = row.original;
      return (
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            title="Xem chi tiết"
            aria-label="Xem chi tiết"
            className={actionBtn}
            onClick={() => onView(s)}
          >
            <Eye size={16} />
          </button>
          {canCompleteSchedule(s) && (
            <button
              type="button"
              title="Đánh dấu hoàn thành"
              aria-label="Đánh dấu hoàn thành"
              className={cn(actionBtn, "text-success hover:bg-success/10 hover:text-success")}
              disabled={busy}
              onClick={() => onComplete(s)}
            >
              <CircleCheck size={16} />
            </button>
          )}
          {canMarkNoShow(s) && (
            <button
              type="button"
              title="Đánh dấu vắng mặt"
              aria-label="Đánh dấu vắng mặt"
              className={cn(actionBtn, "text-warning hover:bg-warning/10 hover:text-warning")}
              disabled={busy}
              onClick={() => onNoShow(s)}
            >
              <UserX size={16} />
            </button>
          )}
          {canAdminCancel(s) && (
            <button
              type="button"
              title="Huỷ buổi"
              aria-label="Huỷ buổi"
              className={cn(actionBtn, "text-error hover:bg-error/10 hover:text-error")}
              disabled={busy}
              onClick={() => onCancel(s)}
            >
              <XCircle size={16} />
            </button>
          )}
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const scheduleExportColumns = [
  { header: "Ngày", value: (s) => formatDayLong(toVnDateKey(s.startTime)) },
  { header: "Giờ tập", value: (s) => formatTimeRange(s.startTime, s.endTime) },
  { header: "Hội viên", value: (s) => s.memberName },
  { header: "Email", value: (s) => s.memberEmail },
  { header: "Số điện thoại", value: (s) => s.memberPhone },
  { header: "Huấn luyện viên", value: (s) => s.trainerName },
  { header: "Gói tập", value: (s) => s.planName },
  {
    header: "Buổi PT (đã dùng/tổng)",
    value: (s) =>
      s.ptSessionsTotal > 0 ? `${s.ptSessionsUsed}/${s.ptSessionsTotal}` : "",
  },
  { header: "Trạng thái", value: (s) => getScheduleStatusCfg(s).label },
  { header: "Ghi chú của hội viên", value: (s) => s.notes ?? "" },
  { header: "Lý do huỷ", value: (s) => s.cancelReason ?? "" },
  { header: "Đặt lúc", value: (s) => formatDateTime(s.createdAt) },
];
