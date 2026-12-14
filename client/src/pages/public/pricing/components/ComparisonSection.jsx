import { useState } from "react";
import { Check, ChevronDown, Minus } from "lucide-react";
import { formatCurrency } from "@/utils/formatCurrency";
import { cn } from "@/utils/cn";

// Số dòng quyền lợi hiển thị khi thu gọn; phần còn lại mở bằng nút "Xem thêm".
const COLLAPSED_ROWS = 5;

// Hợp quyền lợi của mọi gói, giữ thứ tự xuất hiện đầu tiên (gói ngắn hạn trước).
// So khớp không phân biệt hoa thường.
function collectFeatures(plans) {
  const seen = new Set();
  const rows = [];
  plans.forEach((plan) =>
    plan.features.forEach((f) => {
      const key = f.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        rows.push(f);
      }
    }),
  );
  return rows;
}

const hasFeature = (plan, feature) =>
  plan.features.some((f) => f.toLowerCase() === feature.toLowerCase());

function Cell({ value, highlight }) {
  return (
    <td className={cn("px-3 py-3 text-center", highlight && "bg-primary/5")}>
      {value === true && <Check size={16} className="mx-auto text-primary" />}
      {value === false && (
        <Minus size={16} className="mx-auto text-base-content/15" />
      )}
      {typeof value === "string" && (
        <span className="text-sm font-semibold text-base-content/80">
          {value}
        </span>
      )}
    </td>
  );
}

function Row({ label, plans, getValue }) {
  return (
    <tr>
      {/* Cột nhãn dính bên trái để khi cuộn ngang trên mobile vẫn biết đang xem dòng nào */}
      <th
        scope="row"
        className="sticky left-0 z-10 w-48 min-w-40 bg-base-200 px-4 py-3 text-left text-sm font-medium text-base-content/80"
      >
        {label}
      </th>
      {plans.map((plan) => (
        <Cell
          key={plan.id}
          value={getValue(plan)}
          highlight={plan.isFeatured}
        />
      ))}
    </tr>
  );
}

export default function ComparisonSection({ plans }) {
  const [expanded, setExpanded] = useState(false);

  // Chỉ có 1 gói thì không có gì để so sánh
  if (plans.length < 2) return null;

  const features = collectFeatures(plans);
  const hasPt = plans.some((p) => p.ptSessionCount > 0);
  const visible = expanded ? features : features.slice(0, COLLAPSED_ROWS);
  const hiddenCount = features.length - visible.length;
  const canToggle = features.length > COLLAPSED_ROWS;

  return (
    <section className="wrapper mb-20">
      <h2 className="mb-6 text-center font-display text-2xl font-black tracking-tight uppercase">
        So Sánh Các Gói
      </h2>

      <div className="overflow-x-auto rounded-box border border-base-content/10 bg-base-200">
        <table className="w-full min-w-[560px] border-collapse">
          <thead>
            <tr className="border-b border-base-content/10">
              <th className="sticky left-0 z-10 w-48 min-w-40 bg-base-200 px-4 py-4 text-left align-bottom text-[10px] tracking-[0.2em] text-base-content/40 uppercase">
                Quyền lợi
              </th>
              {/* Gộp Thời hạn / Giá / Giá mỗi tháng vào tiêu đề cột để bớt 3 dòng */}
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  className={cn(
                    "px-3 py-4 text-center align-bottom",
                    plan.isFeatured && "bg-primary/5",
                  )}
                >
                  {plan.isFeatured && (
                    <span className="mb-1 block text-[10px] font-bold tracking-widest text-primary uppercase">
                      Đề xuất
                    </span>
                  )}
                  <span className="block font-display text-sm font-bold tracking-wide uppercase">
                    {plan.name}
                  </span>
                  <span className="mt-1 block font-display text-base font-black">
                    {formatCurrency(plan.price)}
                  </span>
                  <span className="mt-0.5 block text-[11px] font-normal text-base-content/50">
                    {plan.durationLabel}
                    {plan.perMonth &&
                      ` · ≈ ${formatCurrency(Math.round(plan.perMonth))}/tháng`}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-base-content/5">
            {hasPt && (
              <Row
                label="Buổi PT kèm gói"
                plans={plans}
                getValue={(p) =>
                  p.ptSessionCount > 0 ? `${p.ptSessionCount} buổi` : false
                }
              />
            )}
            {visible.map((feature) => (
              <Row
                key={feature}
                label={feature}
                plans={plans}
                getValue={(p) => hasFeature(p, feature)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {canToggle && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wide text-base-content/60 uppercase transition-colors hover:text-primary"
          >
            {expanded ? "Thu gọn" : `Xem thêm ${hiddenCount} quyền lợi`}
            <ChevronDown
              size={14}
              className={cn("transition-transform", expanded && "rotate-180")}
            />
          </button>
        </div>
      )}
    </section>
  );
}
