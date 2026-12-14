import { CalendarPlus, Dumbbell } from "lucide-react";
import { daysLeft, daysUntil } from "@/utils/membershipDates";
import { formatDateOnly } from "@/utils/scheduleTime";

const startsIn = (days) =>
  days <= 1 ? "Bắt đầu ngày mai" : `Bắt đầu sau ${days} ngày`;

// Các gói đã thanh toán và đang xếp hàng sau gói hiện tại: đường nét đứt nối từ thẻ gói hiện tại xuống
// từng gói tiếp theo để member thấy ngay "mình còn gói về sau" và tổng thời hạn thực tế.
export default function UpcomingMemberships({ items }) {
  if (items.length === 0) return null;

  const last = items[items.length - 1];

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-base-content/50 uppercase">
          <CalendarPlus size={14} className="text-primary" />
          Gói tiếp theo
        </p>
        <p className="text-xs text-base-content/50">
          Có hiệu lực đến{" "}
          <strong className="text-base-content">
            {formatDateOnly(last.endDate)}
          </strong>{" "}
          · còn {daysLeft(last.endDate)} ngày
        </p>
      </div>

      <ol className="relative space-y-3 border-l-2 border-dashed border-primary/30 pl-5">
        {items.map((m) => (
          <li
            key={m.id}
            className="relative rounded-field border border-primary/20 bg-primary/5 p-4"
          >
            <span
              aria-hidden="true"
              className="absolute top-1/2 -left-[1.7rem] size-3 -translate-y-1/2 rounded-full border-2 border-primary bg-base-200"
            />

            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold tracking-wide uppercase">
                  {m.planName}
                </p>
                <p className="mt-0.5 text-xs text-base-content/60">
                  {formatDateOnly(m.startDate)} → {formatDateOnly(m.endDate)}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                {startsIn(daysUntil(m.startDate))}
              </span>
            </div>

            {m.ptSessionsTotal > 0 && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-base-content/60">
                <Dumbbell size={12} className="text-primary" />
                Kèm {m.ptSessionsTotal} buổi PT
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
