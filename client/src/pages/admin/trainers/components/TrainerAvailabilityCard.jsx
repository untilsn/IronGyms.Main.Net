import { Clock } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import { weekdayKey, WEEKDAYS } from "@/utils/weekdays";

// Giờ rảnh LẶP THEO TUẦN (giờ Việt Nam). Admin chỉ xem: PT tự đặt ở khu tài khoản của mình.
export default function TrainerAvailabilityCard({ availability = [], weeklyHours = 0 }) {
  const byDay = Object.fromEntries(WEEKDAYS.map((d) => [d.key, []]));
  for (const item of availability) byDay[weekdayKey(item.dayOfWeek)]?.push(item);

  return (
    <AdminCard
      title="Giờ rảnh hàng tuần"
      icon={Clock}
      action={
        availability.length > 0 && (
          <span className="text-xs text-base-content/50">
            Tổng {weeklyHours} giờ / tuần
          </span>
        )
      }
    >
      {availability.length === 0 ? (
        <p className="text-sm text-base-content/50">
          PT chưa đặt giờ rảnh nào.
        </p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {WEEKDAYS.map(({ key, label }) => (
            <li
              key={key}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
            >
              <span className="w-20 shrink-0 text-sm font-medium">{label}</span>
              {byDay[key].length === 0 ? (
                <span className="text-sm text-base-content/35">Nghỉ</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {byDay[key].map((s) => (
                    <span
                      key={`${s.startTime}-${s.endTime}`}
                      className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium whitespace-nowrap text-success tabular-nums"
                    >
                      {s.startTime.slice(0, 5)} – {s.endTime.slice(0, 5)}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
