import { CalendarClock } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import { formatSlotChip, formatTime } from "@/utils/scheduleTime";

// Vài buổi gần nhất sắp diễn ra. Xem và xử lý đầy đủ ở mục Lịch PT.
// `total` là tổng số buổi sắp tới (stats.upcomingSessions), có thể lớn hơn số buổi đang liệt kê.
export default function TrainerUpcomingCard({ sessions = [], total = 0 }) {
  const more = Math.max(0, total - sessions.length);

  return (
    <AdminCard title="Buổi tập sắp tới" icon={CalendarClock}>
      {sessions.length === 0 ? (
        <p className="text-sm text-base-content/50">
          Chưa có buổi nào được đặt.
        </p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium tabular-nums">
                  {formatSlotChip(s.startTime)} – {formatTime(s.endTime)}
                </p>
                {s.notes && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-base-content/50">
                    {s.notes}
                  </p>
                )}
              </div>
              <Link
                to={`/admin/members/${s.memberId}`}
                className="text-sm text-base-content/70 transition-colors hover:text-primary"
              >
                {s.memberName}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {(more > 0 || sessions.length > 0) && (
        <p className="mt-4 text-xs text-base-content/45">
          {more > 0 && `Còn ${more} buổi khác. `}
          Xem đầy đủ ở mục{" "}
          <Link to="/admin/schedules" className="text-primary hover:underline">
            Lịch PT
          </Link>
          .
        </p>
      )}
    </AdminCard>
  );
}
