import { Dumbbell } from "lucide-react";
import Button from "@/components/ui/Button";
import DashboardCard, {
  CardEmpty,
} from "@/components/account/DashboardCard";
import { cn } from "@/utils/cn";
import { formatDateOnly, SCHEDULE_RULES } from "@/utils/scheduleTime";

const LOW_QUOTA = 2;

export default function PtQuotaCard({ quota, loading }) {
  if (loading) {
    return <div className="h-44 animate-pulse rounded-box bg-base-200" />;
  }

  if (quota.length === 0) {
    return (
      <DashboardCard title="Buổi PT còn lại" icon={Dumbbell}>
        <CardEmpty
          icon={Dumbbell}
          text="Bạn chưa có gói tập kèm PT đang hoạt động."
          action={
            <Button
              to="/dashboard/membership"
              size="sm"
              fullWidth={false}
              className="rounded-lg"
            >
              Xem gói tập
            </Button>
          }
        />
      </DashboardCard>
    );
  }

  const total = quota.reduce((sum, q) => sum + q.total, 0);
  const remaining = quota.reduce((sum, q) => sum + q.remaining, 0);
  const isLow = remaining <= LOW_QUOTA;

  return (
    <DashboardCard title="Buổi PT còn lại" icon={Dumbbell}>
      <div className="flex items-end gap-2">
        <span
          className={cn(
            "font-display text-5xl font-black tracking-tight",
            isLow ? "text-warning" : "text-primary",
          )}
        >
          {remaining}
        </span>
        <span className="pb-1.5 text-sm text-base-content/50">
          / {total} buổi
        </span>
      </div>

      {remaining === 0 && (
        <p className="mt-2 text-sm text-warning">
          Bạn đã dùng hết số buổi PT. Gia hạn hoặc mua gói mới để đặt thêm.
        </p>
      )}

      <ul className="mt-5 space-y-4">
        {quota.map((q) => {
          const usedPercent =
            q.total > 0 ? Math.round((q.used / q.total) * 100) : 0;

          return (
            <li key={q.memberMembershipId}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium">
                  {q.membershipPlanName}
                </span>
                <span className="shrink-0 text-xs text-base-content/50">
                  Còn {q.remaining}/{q.total}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`Đã dùng ${q.used}/${q.total} buổi PT`}
                aria-valuenow={usedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-base-300"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${usedPercent}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-base-content/40">
                Hạn dùng đến {formatDateOnly(q.endDate)}
              </p>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 rounded-field bg-base-300 px-3 py-2 text-xs text-base-content/60">
        Huỷ trước giờ tập {SCHEDULE_RULES.freeCancelHours} giờ để được hoàn
        buổi. Huỷ muộn hoặc vắng mặt sẽ bị tính là đã dùng.
      </p>
    </DashboardCard>
  );
}
