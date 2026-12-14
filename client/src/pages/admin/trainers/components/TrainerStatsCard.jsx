import {
  CalendarClock,
  CircleCheck,
  Clock,
  Hourglass,
  UserX,
  Users,
} from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import { cn } from "@/utils/cn";

export default function TrainerStatsCard({ stats = {} }) {
  const pending = stats.pendingConfirmSessions ?? 0;

  const items = [
    {
      label: "Buổi đã dạy xong",
      value: stats.completedSessions ?? 0,
      icon: CircleCheck,
    },
    {
      label: "Buổi sắp diễn ra",
      value: stats.upcomingSessions ?? 0,
      icon: CalendarClock,
    },
    {
      label: "Chờ xác nhận kết quả",
      value: pending,
      icon: Hourglass,
      // Quá giờ mà chưa ai đánh dấu hoàn thành / vắng mặt: nhắc admin để ý.
      warn: pending > 0,
    },
    {
      label: "Hội viên đã dạy",
      value: stats.memberCount ?? 0,
      icon: Users,
    },
    {
      label: "Huỷ / vắng mặt",
      value: (stats.cancelledSessions ?? 0) + (stats.noShowSessions ?? 0),
      icon: UserX,
    },
    {
      label: "Giờ rảnh mỗi tuần",
      value: `${stats.weeklyAvailableHours ?? 0} giờ`,
      icon: Clock,
    },
  ];

  return (
    <AdminCard title="Thống kê">
      <ul className="divide-y divide-base-content/10">
        {items.map(({ label, value, icon: Icon, warn }) => (
          <li
            key={label}
            className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
          >
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-full",
                warn ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary",
              )}
            >
              <Icon size={20} />
            </span>

            <div className="min-w-0">
              <p className="text-xs text-base-content/50">{label}</p>
              <p className="truncate font-display text-2xl font-bold tabular-nums">
                {value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
