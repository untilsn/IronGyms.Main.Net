import { Check, Dumbbell } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/utils/formatCurrency";
import { cn } from "@/utils/cn";

// Số cột theo màn hình; flex-wrap + justify-center để hàng cuối thiếu gói (vd 5 gói ở 3 cột = 3 + 2)
// tự canh giữa. Mỗi chuỗi viết đầy đủ để Tailwind quét được, không ghép chuỗi động.
const BASE_BASIS =
  "basis-full sm:basis-[calc((100%_-_1.5rem)/2)] lg:basis-[calc((100%_-_3rem)/3)]";
const XL_BASIS = {
  3: "xl:basis-[calc((100%_-_3rem)/3)]",
  4: "xl:basis-[calc((100%_-_4.5rem)/4)]",
  5: "xl:basis-[calc((100%_-_6rem)/5)]",
};

function PlanCard({ plan, className }) {
  const featured = plan.isFeatured;

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-box border p-6",
        featured
          ? "border-primary/40 bg-base-300 shadow-2xl shadow-primary/10 xl:-translate-y-2"
          : "border-base-content/10 bg-base-200 transition-colors hover:bg-base-300",
        className,
      )}
    >
      {featured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-black tracking-widest whitespace-nowrap text-primary-content uppercase">
          Đề xuất
        </span>
      )}

      <p className="text-xs font-bold tracking-widest text-primary uppercase">
        {plan.durationLabel}
      </p>
      <h3 className="mt-1 font-display text-lg font-bold tracking-wide uppercase">
        {plan.name}
      </h3>

      <p className="mt-5 font-display text-3xl font-black tracking-tight">
        {formatCurrency(plan.price)}
      </p>
      <div className="mt-1 flex min-h-6 flex-wrap items-center gap-2 text-xs text-base-content/50">
        {plan.perMonth && (
          <span>≈ {formatCurrency(Math.round(plan.perMonth))} / tháng</span>
        )}
        {plan.savingPercent > 0 && (
          <span className="rounded-full bg-success/15 px-2 py-0.5 font-semibold text-success">
            Tiết kiệm {plan.savingPercent}%
          </span>
        )}
      </div>

      {plan.ptSessionCount > 0 && (
        <p className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          <Dumbbell size={12} />
          Kèm {plan.ptSessionCount} buổi PT
        </p>
      )}

      {plan.features.length > 0 ? (
        <ul className="mt-6 flex-1 space-y-3">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 text-sm text-base-content/80"
            >
              <Check size={16} className="mt-0.5 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 flex-1 text-sm text-base-content/60">
          {plan.description}
        </p>
      )}

      <Button
        to={`/checkout/membership/${plan.id}`}
        variant={featured ? "primary" : "outline"}
        fullWidth
        className="mt-8 rounded-lg"
      >
        Chọn gói này
      </Button>
    </article>
  );
}

export default function PricingGrid({ plans }) {
  const xlBasis = XL_BASIS[Math.min(Math.max(plans.length, 3), 5)];

  return (
    <section className="wrapper mb-20">
      <div className="flex flex-wrap justify-center gap-6 pt-3">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            className={cn(BASE_BASIS, xlBasis)}
          />
        ))}
      </div>
    </section>
  );
}
