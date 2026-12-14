import { Tags } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import { formatCurrency } from "@/utils/formatCurrency";

// Doanh thu theo danh mục sản phẩm trong kỳ, nhiều nhất trước.
export default function CategoryRevenueCard({ categories }) {
  return (
    <AdminCard title="Theo danh mục" icon={Tags}>
      {categories.length === 0 ? (
        <p className="py-10 text-center text-sm text-base-content/45">
          Chưa có doanh thu trong khoảng này.
        </p>
      ) : (
        <ul className="space-y-4">
          {categories.map((c) => (
            <li key={c.categoryId}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">
                  {c.categoryName}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {formatCurrency(c.revenue)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  role="progressbar"
                  aria-label={`Tỷ trọng ${c.categoryName}`}
                  aria-valuenow={c.revenueShare}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-300"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, c.revenueShare)}%` }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right text-xs text-base-content/50 tabular-nums">
                  {c.revenueShare.toLocaleString("vi-VN")}% ·{" "}
                  {c.unitsSold.toLocaleString("vi-VN")} sp
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
