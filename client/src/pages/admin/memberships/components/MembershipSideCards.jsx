import { Dumbbell, History } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getMembershipPhase } from "@/utils/membershipPhase";

// Buổi PT: tổng là snapshot lúc mua, đã dùng tính từ lịch tập (huỷ muộn và vắng mặt vẫn bị trừ).
export function MembershipPtCard({ membership: m }) {
  const pct =
    m.ptSessionsTotal > 0
      ? Math.min(100, Math.round((m.ptSessionsUsed / m.ptSessionsTotal) * 100))
      : 0;

  return (
    <AdminCard title="Buổi PT" icon={Dumbbell}>
      {m.ptSessionsTotal === 0 ? (
        <p className="text-sm text-base-content/50">Gói thường, không kèm buổi PT.</p>
      ) : (
        <>
          <p className="font-display text-3xl font-bold tabular-nums">
            {m.ptSessionsRemaining}
            <span className="ml-1.5 text-sm font-normal text-base-content/50">
              / {m.ptSessionsTotal} buổi còn lại
            </span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-2 overflow-hidden rounded-full bg-base-300"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-base-content/50">Đã dùng {m.ptSessionsUsed} buổi</p>
        </>
      )}
    </AdminCard>
  );
}

// Các lượt đăng ký khác của cùng hội viên, để thấy gói nối tiếp nhau.
export function MembershipSiblingsCard({ items }) {
  const location = useLocation();

  return (
    <AdminCard title="Gói khác của hội viên" icon={History}>
      {items.length === 0 ? (
        <p className="text-sm text-base-content/50">Hội viên chỉ có gói này.</p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {items.map((x) => (
            <li key={x.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/admin/memberships/${x.id}`}
                  state={location.state}
                  className="text-sm font-medium transition-colors hover:text-primary"
                >
                  {x.planName}
                </Link>
                <Pill cfg={getMembershipPhase(x.phase)} className="px-2 py-0.5 text-[11px]" />
              </div>
              <p className="mt-0.5 text-xs text-base-content/50">
                {formatDate(x.startDate)} – {formatDate(x.endDate)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
