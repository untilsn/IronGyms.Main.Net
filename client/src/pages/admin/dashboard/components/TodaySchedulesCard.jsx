import Avatar from "@/components/ui/Avatar";
import StatusBadge from "@/components/ui/StatusBadge";
import { getImageUrl } from "@/utils/getImageUrl";
import { SCHEDULE_STATUS, getDisplayStatus } from "@/utils/scheduleStatus";
import { formatTimeRange } from "@/utils/scheduleTime";

import DashboardPanel, { PanelEmpty } from "./DashboardPanel";

export default function TodaySchedulesCard({ items, to }) {
  return (
    <DashboardPanel title="Buổi PT hôm nay" to={to}>
      {items.length === 0 ? (
        <PanelEmpty>Hôm nay không có buổi PT nào.</PanelEmpty>
      ) : (
        <ul className="px-5 py-2">
          {items.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-3 border-b border-base-content/5 py-3 last:border-b-0"
            >
              <Avatar src={getImageUrl(s.memberAvatarUrl)} name={s.memberName} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {s.memberName}
                </span>
                <span className="block truncate text-xs text-base-content/50">
                  {formatTimeRange(s.startTime, s.endTime)} · PT {s.trainerName}
                </span>
              </span>
              <StatusBadge config={SCHEDULE_STATUS[getDisplayStatus(s)]} />
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  );
}
