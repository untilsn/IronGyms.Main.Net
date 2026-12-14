import { Hand, History, ScanLine } from "lucide-react";
import { formatDateTime } from "@/utils/formatDateTime";
import DashboardCard, { CardEmpty } from "../../../../components/account/DashboardCard";

const METHOD = {
  QrCode: { label: "Quét mã QR", icon: ScanLine },
  Manual: { label: "Nhân viên check-in", icon: Hand },
};

export default function RecentCheckinsCard({ checkIns, className, viewAllTo }) {
  return (
    <DashboardCard
      title="Check-in gần đây"
      icon={History}
      viewAllTo={viewAllTo}
      className={className}
    >
      {checkIns.length === 0 ? (
        <CardEmpty icon={History} text="Bạn chưa có lượt check-in nào." />
      ) : (
        <ul className="divide-y divide-base-content/10">
          {checkIns.map((c) => {
            const { label, icon: Icon } = METHOD[c.method] ?? METHOD.Manual;
            return (
              <li
                key={c.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {formatDateTime(c.checkedInAt)}
                  </p>
                  <p className="text-xs text-base-content/50">{label}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
