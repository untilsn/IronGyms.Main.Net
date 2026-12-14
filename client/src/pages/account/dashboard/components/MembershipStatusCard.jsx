import { CreditCard } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatDateTime } from "@/utils/formatDateTime";
import { cn } from "@/utils/cn";
import DashboardCard, { CardEmpty } from "../../../../components/account/DashboardCard";

export default function MembershipStatusCard({ membership, className }) {
  if (!membership) {
    return (
      <DashboardCard title="Gói tập" icon={CreditCard} className={className}>
        <CardEmpty
          icon={CreditCard}
          text="Bạn chưa có gói tập đang hoạt động."
          action={
            <Button
              to="/pricing"
              size="sm"
              fullWidth={false}
              className="rounded-lg"
            >
              Xem bảng giá
            </Button>
          }
        />
      </DashboardCard>
    );
  }

  const { planName, startDate, endDate, daysLeft } = membership;
  const totalDays = Math.max(
    1,
    Math.round((new Date(endDate) - new Date(startDate)) / 86_400_000),
  );
  const usedPercent = Math.min(
    100,
    Math.max(0, ((totalDays - daysLeft) / totalDays) * 100),
  );
  const expiringSoon = daysLeft <= 7;

  return (
    <DashboardCard title="Gói tập" icon={CreditCard} className={className}>
      <p className="font-display text-2xl font-black tracking-tight uppercase">
        {planName}
      </p>

      <p
        className={cn(
          "mt-1 text-sm font-semibold",
          expiringSoon ? "text-warning" : "text-success",
        )}
      >
        {daysLeft === 0 ? "Hết hạn hôm nay" : `Còn ${daysLeft} ngày`}
      </p>

      <div
        role="progressbar"
        aria-valuenow={Math.round(usedPercent)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-2 overflow-hidden rounded-full bg-base-300"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all",
            expiringSoon ? "bg-warning" : "bg-primary",
          )}
          style={{ width: `${usedPercent}%` }}
        />
      </div>

      <dl className="mt-3 flex justify-between text-xs text-base-content/50">
        <div>
          <dt className="sr-only">Bắt đầu</dt>
          <dd>{formatDateTime(startDate)}</dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">Hết hạn</dt>
          <dd>{formatDateTime(endDate)}</dd>
        </div>
      </dl>

      <Button
        to="/pricing"
        size="sm"
        variant={expiringSoon ? "primary" : "outline"}
        fullWidth
        className="mt-5 rounded-lg"
      >
        Gia hạn gói
      </Button>
    </DashboardCard>
  );
}
