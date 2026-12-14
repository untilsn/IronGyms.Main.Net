import { Eye } from "lucide-react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency } from "@/utils/formatCurrency";
import { MEMBERSHIP_STATUS } from "@/utils/membershipStatus";
import { formatDateOnly } from "@/utils/scheduleTime";
import { cn } from "@/utils/cn";

const th =
  "py-3 pr-4 text-left text-xs font-bold tracking-widest text-base-content/40 uppercase";

export default function MembershipHistoryTable({
  items,
  selectedId,
  onSelect,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr className="border-b border-base-content/10">
            <th className={th}>Gói</th>
            <th className={th}>Giá</th>
            <th className={th}>Thời gian</th>
            <th className={th}>Trạng thái</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((m) => (
            <tr
              key={m.id}
              className={cn(
                "border-b border-base-content/10 transition-colors last:border-b-0",
                m.id === selectedId && "bg-primary/5",
              )}
            >
              <td className="py-3 pr-4 text-sm font-medium">{m.planName}</td>
              <td className="py-3 pr-4 text-sm text-base-content/70">
                {m.price != null ? formatCurrency(m.price) : "—"}
              </td>
              <td className="py-3 pr-4 text-sm whitespace-nowrap text-base-content/60">
                {formatDateOnly(m.startDate)} → {formatDateOnly(m.endDate)}
                {/* Chưa thanh toán thì ngày chỉ là dự kiến, được chốt lại khi thanh toán thành công */}
                {m.status === "PendingPayment" && (
                  <span className="ml-1 text-xs text-base-content/40">
                    (dự kiến)
                  </span>
                )}
              </td>
              <td className="py-3 pr-4">
                <StatusBadge
                  config={MEMBERSHIP_STATUS[m.status]}
                  fallback={m.status}
                />
              </td>
              <td className="py-3 text-right">
                <Button
                  variant="ghost"
                  size="xs"
                  fullWidth={false}
                  leftIcon={<Eye size={12} />}
                  onClick={() => onSelect(m.id)}
                  className="rounded-md"
                >
                  Xem thanh toán
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
