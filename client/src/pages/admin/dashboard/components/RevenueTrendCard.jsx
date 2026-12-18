import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import { useMemo } from "react";
import { Bar } from "react-chartjs-2";

import { formatCurrency } from "@/utils/formatCurrency";

import DashboardPanel from "./DashboardPanel";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

// Màu theme đọc từ CSS để biểu đồ đổi theo khi chỉnh theme (canvas không dùng được class Tailwind).
const cssColor = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
  fallback;

const compact = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// "2026-10-20" -> các phần số, không qua new Date() để múi giờ trình duyệt không làm lệch ngày.
const parts = (date) => date.split("-");
const axisLabel = (date) => {
  const [, m, d] = parts(date);
  return `${d}/${m}`;
};
const fullDate = (date) => {
  const [y, m, d] = parts(date);
  return `${d}/${m}/${y}`;
};

function LegendDot({ className, label, value }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`size-2.5 rounded-sm ${className}`} />
      <span className="text-base-content/55">{label}</span>
      <span className="font-semibold tabular-nums">{formatCurrency(value)}</span>
    </div>
  );
}

// revenue: { days, total, membershipTotal, shopTotal, points: [{ date, membership, shop }] }
export default function RevenueTrendCard({ revenue, className }) {
  const { points } = revenue;
  const hasRevenue = revenue.total > 0;

  const data = useMemo(
    () => ({
      labels: points.map((p) => axisLabel(p.date)),
      datasets: [
        {
          label: "Gói tập",
          data: points.map((p) => p.membership),
          backgroundColor: cssColor("--color-primary", "#e86c31"),
          borderRadius: 3,
          maxBarThickness: 18,
        },
        {
          label: "Cửa hàng",
          data: points.map((p) => p.shop),
          backgroundColor: cssColor("--color-info", "#4aa9d6"),
          borderRadius: 3,
          maxBarThickness: 18,
        },
      ],
    }),
    [points],
  );

  const options = useMemo(() => {
    const tick = "rgba(229, 226, 225, 0.55)";
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => fullDate(points[items[0].dataIndex].date),
            label: (item) =>
              `${item.dataset.label}: ${formatCurrency(item.parsed.y)}`,
            footer: (items) =>
              `Tổng: ${formatCurrency(items.reduce((s, i) => s + i.parsed.y, 0))}`,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: tick, maxRotation: 0, autoSkipPadding: 14 },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: { color: "rgba(229, 226, 225, 0.08)" },
          border: { display: false },
          ticks: { color: tick, callback: (v) => compact.format(v) },
        },
      },
    };
  }, [points]);

  return (
    <DashboardPanel
      title={`Doanh thu ${revenue.days} ngày qua`}
      to="/admin/plan-revenue"
      linkLabel="Báo cáo"
      className={className}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 pt-4">
        <p className="font-display text-2xl font-bold tabular-nums">
          {formatCurrency(revenue.total)}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <LegendDot
            className="bg-primary"
            label="Gói tập"
            value={revenue.membershipTotal}
          />
          <LegendDot
            className="bg-info"
            label="Cửa hàng"
            value={revenue.shopTotal}
          />
        </div>
      </div>

      <div className="p-5">
        {hasRevenue ? (
          <div
            role="img"
            aria-label={`Biểu đồ doanh thu ${revenue.days} ngày gần nhất theo ngày`}
            className="h-64"
          >
            <Bar data={data} options={options} />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center text-sm text-base-content/45">
            Chưa có doanh thu trong {revenue.days} ngày qua.
          </div>
        )}
      </div>
    </DashboardPanel>
  );
}
