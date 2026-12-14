import { useMemo, useState } from "react";
import { Dumbbell, Ticket } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAvailablePlans } from "@/hooks/useMemberships";
import { enrichPlans } from "@/utils/planPricing";
import PricingHero from "./components/PricingHero";
import PricingTabs from "./components/PricingTabs";
import PricingGrid from "./components/PricingGrid";
import ComparisonSection from "./components/ComparisonSection";
import PricingCta from "./components/PricingCta";

function PricingSkeleton() {
  return (
    <div className="wrapper mb-32 grid gap-6 md:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-96 animate-pulse rounded-box bg-base-200" />
      ))}
    </div>
  );
}

// Mỗi tab chỉ có tối đa 1 gói "Đề xuất": giữ gói đầu tiên có isFeatured,
// bỏ cờ ở các gói còn lại của cùng tab.
function keepOneFeatured(plans) {
  let found = false;
  return plans.map((plan) => {
    if (!plan.isFeatured) return plan;
    if (!found) {
      found = true;
      return plan;
    }
    return { ...plan, isFeatured: false };
  });
}

const isPtPlan = (plan) => plan.ptSessionCount > 0;

export default function PricingPage() {
  const { data, isLoading, isError, refetch } = useAvailablePlans();
  const [tab, setTab] = useState("regular");

  // Tách gói thường / gói PT rồi enrich riêng từng nhóm để "tiết kiệm %" và giá/tháng
  // được so trong cùng nhóm (không so gói PT với gói thường).
  const groups = useMemo(() => {
    const all = data ?? [];
    return {
      regular: keepOneFeatured(enrichPlans(all.filter((p) => !isPtPlan(p)))),
      pt: keepOneFeatured(enrichPlans(all.filter(isPtPlan))),
    };
  }, [data]);

  const tabs = [
    { key: "regular", label: "Gói thường", icon: Ticket },
    { key: "pt", label: "Gói kèm PT", icon: Dumbbell },
  ]
    .map((t) => ({ ...t, count: groups[t.key].length }))
    .filter((t) => t.count > 0);

  // Nếu tab đang chọn không còn gói nào (vd chỉ có gói thường) thì rơi về tab đầu tiên còn dữ liệu.
  const activeKey = tabs.some((t) => t.key === tab) ? tab : tabs[0]?.key;
  const plans = activeKey ? groups[activeKey] : [];

  return (
    <main>
      <PricingHero />

      {isLoading && <PricingSkeleton />}

      {isError && (
        <div className="wrapper mb-32 flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-error">
            Không tải được bảng giá, vui lòng thử lại.
          </p>
          <Button
            variant="outline"
            size="sm"
            fullWidth={false}
            onClick={() => refetch()}
            className="rounded-lg"
          >
            Thử lại
          </Button>
        </div>
      )}

      {!isLoading && !isError && tabs.length === 0 && (
        <p className="wrapper mb-32 py-16 text-center text-base-content/50">
          Hiện chưa có gói tập nào được mở bán.
        </p>
      )}

      {plans.length > 0 && (
        <>
          <PricingTabs tabs={tabs} value={activeKey} onChange={setTab} />

          <div
            id="pricing-panel"
            role={tabs.length > 1 ? "tabpanel" : undefined}
            aria-labelledby={
              tabs.length > 1 ? `pricing-tab-${activeKey}` : undefined
            }
          >
            <PricingGrid plans={plans} />
            {/* key theo tab để bảng so sánh tự thu gọn lại khi đổi tab */}
            <ComparisonSection key={activeKey} plans={plans} />
          </div>
        </>
      )}

      <PricingCta />
    </main>
  );
}
