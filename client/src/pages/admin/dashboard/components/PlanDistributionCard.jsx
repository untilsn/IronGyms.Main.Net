import DashboardPanel, { PanelEmpty } from "./DashboardPanel";

export default function PlanDistributionCard({ items, to }) {
  const total = items.reduce((sum, p) => sum + p.activeCount, 0);
  const max = Math.max(1, ...items.map((p) => p.activeCount));

  return (
    <DashboardPanel title="Gói đang được dùng" to={to}>
      {items.length === 0 ? (
        <PanelEmpty>Chưa có gói nào đang chạy.</PanelEmpty>
      ) : (
        <ul className="space-y-4 p-5">
          {items.map((p) => {
            const percent = total > 0 ? Math.round((p.activeCount / total) * 100) : 0;
            return (
              <li key={p.planId}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium">
                    {p.planName}
                  </span>
                  <span className="shrink-0 text-xs text-base-content/50 tabular-nums">
                    {p.activeCount} · {percent}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-base-300">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(p.activeCount / max) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}
