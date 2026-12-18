import { Link } from "react-router-dom";

import Avatar from "@/components/ui/Avatar";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";
import { formatDateOnly } from "@/utils/scheduleTime";

import DashboardPanel, { PanelEmpty } from "./DashboardPanel";

const daysLabel = (days) =>
  days === 0 ? "Hết hạn hôm nay" : `Còn ${days} ngày`;

export default function ExpiringMembershipsCard({ items, to }) {
  return (
    <DashboardPanel title="Gói sắp hết hạn" to={to}>
      {items.length === 0 ? (
        <PanelEmpty>Không có gói nào hết hạn trong 7 ngày tới.</PanelEmpty>
      ) : (
        <ul className="px-5 py-2">
          {items.map((m) => (
            <li
              key={m.membershipId}
              className="border-b border-base-content/5 last:border-b-0"
            >
              <Link
                to={`/admin/memberships/${m.membershipId}`}
                className="-mx-2 flex items-center gap-3 rounded-field px-2 py-3 transition-colors hover:bg-base-content/5"
              >
                <Avatar
                  src={getImageUrl(m.memberAvatarUrl)}
                  name={m.memberName}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {m.memberName}
                  </span>
                  <span className="block truncate text-xs text-base-content/50">
                    {m.planName} · đến {formatDateOnly(m.endDate)}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                    m.daysLeft <= 2
                      ? "bg-error/15 text-error"
                      : "bg-warning/15 text-warning",
                  )}
                >
                  {daysLabel(m.daysLeft)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  );
}
