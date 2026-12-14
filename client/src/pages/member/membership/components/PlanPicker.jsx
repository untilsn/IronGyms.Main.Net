import Button from "@/components/ui/Button";
import { formatCurrency } from "@/utils/formatCurrency";

export default function PlanPicker({ plans, currentPlanId, onSelect }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => {
        const isCurrent = plan.id === currentPlanId;

        return (
          <div
            key={plan.id}
            className="flex flex-col justify-between rounded-box border border-base-content/10 bg-base-100/40 p-5 transition-colors hover:border-primary/40"
          >
            <div>
              <p className="font-display text-lg font-bold tracking-wide uppercase">
                {plan.name}
              </p>
              {plan.description && (
                <p className="mt-1 text-sm text-base-content/50">
                  {plan.description}
                </p>
              )}
              {plan.durationDays && (
                <p className="mt-3 text-xs text-base-content/40">
                  Thời hạn {plan.durationDays} ngày
                </p>
              )}
              {plan.ptSessionCount > 0 && (
                <p className="mt-2 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Kèm {plan.ptSessionCount} buổi PT
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="font-display text-xl font-black text-primary">
                {formatCurrency(plan.price)}
              </span>
              <Button
                variant="outline"
                size="sm"
                fullWidth={false}
                disabled={isCurrent}
                title={
                  isCurrent
                    ? "Bạn đang dùng gói này, dùng nút Gia hạn ở trên"
                    : undefined
                }
                onClick={() => onSelect(plan)}
                className="rounded-lg"
              >
                {isCurrent ? "Đang dùng" : "Chọn gói"}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
