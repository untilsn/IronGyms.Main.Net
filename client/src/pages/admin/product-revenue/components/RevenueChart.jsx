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

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

// Màu theme (index.css) được đọc từ CSS để biểu đồ đổi theo khi chỉnh theme; canvas không dùng được class Tailwind.
const cssColor = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
  fallback;

const compact = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// "2026-10-20" -> các phần số, không qua new Date() để múi giờ trình duyệt không làm lệch ngày.
const parts = (date) => date.split("-");

function axisLabel(date, granularity) {
  const [y, m, d] = parts(date);
  return granularity === "month" ? `${m}/${y}` : `${d}/${m}`;
}

function tooltipTitle(date, granularity) {
  const [y, m, d] = parts(date);
  return granularity === "month" ? `Tháng ${m}/${y}` : `${d}/${m}/${y}`;
}

// series: { granularity: "day" | "month", points: [{ date, revenue, unitsSold, orderCount }] }
export default function RevenueChart({ series }) {
  const { granularity, points } = series;
  const hasRevenue = points.some((p) => p.revenue > 0);

  const data = useMemo(() => {
    const primary = cssColor("--color-primary", "#e86c31");
    return {
      labels: points.map((p) => axisLabel(p.date, granularity)),
      datasets: [
        {
          data: points.map((p) => p.revenue),
          backgroundColor: primary,
          hoverBackgroundColor: cssColor("--color-accent", "#ffb597"),
          borderRadius: 3,
          maxBarThickness: 28,
        },
      ],
    };
  }, [points, granularity]);

  const options = useMemo(() => {
    const tick = "rgba(229, 226, 225, 0.55)";
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) =>
              tooltipTitle(points[items[0].dataIndex].date, granularity),
            label: (item) => `Doanh thu: ${formatCurrency(item.parsed.y)}`,
            afterLabel: (item) => {
              const p = points[item.dataIndex];
              return `${p.unitsSold.toLocaleString("vi-VN")} sản phẩm · ${p.orderCount.toLocaleString("vi-VN")} đơn`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tick, maxRotation: 0, autoSkipPadding: 12 },
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(229, 226, 225, 0.08)" },
          border: { display: false },
          ticks: { color: tick, callback: (v) => compact.format(v) },
        },
      },
    };
  }, [points, granularity]);

  if (!hasRevenue) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-base-content/45">
        Chưa có doanh thu trong khoảng này.
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Biểu đồ doanh thu theo ${granularity === "month" ? "tháng" : "ngày"}`}
      className="h-72"
    >
      <Bar data={data} options={options} />
    </div>
  );
}
