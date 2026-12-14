import Pill from "@/components/ui/Pill";

const SMALL = "px-2 py-0.5 text-[11px]";

// Nhãn nhỏ dưới tên gói: "Có PT" (suy ra từ số buổi PT > 0) và "Đề xuất" (IsFeatured).
export default function PlanBadges({ plan }) {
  if (plan.ptSessionCount <= 0 && !plan.isFeatured) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {plan.ptSessionCount > 0 && (
        <Pill
          cfg={{ label: "Có PT", className: "bg-info/15 text-info" }}
          className={SMALL}
        />
      )}
      {plan.isFeatured && (
        <Pill
          cfg={{ label: "Đề xuất", className: "bg-accent/15 text-accent" }}
          className={SMALL}
        />
      )}
    </div>
  );
}
