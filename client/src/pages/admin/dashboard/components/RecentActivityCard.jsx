import { CreditCard, LogIn, UserPlus } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";

import DashboardPanel, { PanelEmpty } from "./DashboardPanel";
import { timeAgo } from "./dashboardUtils";

const TYPE_CONFIG = {
  CheckIn: { icon: LogIn, className: "bg-info/15 text-info" },
  Payment: { icon: CreditCard, className: "bg-success/15 text-success" },
  Membership: { icon: UserPlus, className: "bg-primary/15 text-primary" },
};

export default function RecentActivityCard({ items }) {
  return (
    <DashboardPanel title="Hoạt động gần đây">
      {items.length === 0 ? (
        <PanelEmpty>Chưa có hoạt động nào.</PanelEmpty>
      ) : (
        <ul className="px-5 py-2">
          {items.map((item, index) => {
            const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.CheckIn;
            const Icon = config.icon;

            return (
              <li
                key={`${item.type}-${item.at}-${index}`}
                className="flex items-center gap-3 border-b border-base-content/5 py-3 last:border-b-0"
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    config.className,
                  )}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {item.title}
                  </span>
                  <span className="block truncate text-xs text-base-content/50">
                    {item.description}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {item.amount != null && (
                    <span className="block text-sm font-semibold tabular-nums">
                      {formatCurrency(item.amount)}
                    </span>
                  )}
                  <span className="block text-xs text-base-content/40">
                    {timeAgo(item.at)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}
