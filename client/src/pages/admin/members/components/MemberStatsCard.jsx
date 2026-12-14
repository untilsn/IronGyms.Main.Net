import {
  CreditCard,
  Dumbbell,
  ScanLine,
  ShoppingBag,
  Wallet,
} from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import { formatCurrency } from "@/utils/formatCurrency";

export default function MemberStatsCard({ stats = {} }) {
  const items = [
    {
      label: "Gói tập đã đăng ký",
      value: stats.membershipCount ?? 0,
      icon: CreditCard,
    },
    {
      label: "Buổi PT đã tập",
      value: stats.ptSessionsCompleted ?? 0,
      icon: Dumbbell,
    },
    {
      label: "Lượt check-in",
      value: stats.checkInCount ?? 0,
      icon: ScanLine,
    },
    {
      label: "Đơn hàng",
      value: stats.orderCount ?? 0,
      icon: ShoppingBag,
    },
    {
      label: "Tổng đã chi",
      value: formatCurrency(stats.totalSpent ?? 0),
      icon: Wallet,
    },
  ];

  return (
    <AdminCard title="Thống kê">
      <ul className="divide-y divide-base-content/10">
        {items.map(({ label, value, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon size={20} />
            </span>

            <div className="min-w-0">
              <p className="text-xs text-base-content/50">{label}</p>
              <p className="truncate font-display text-2xl font-bold">
                {value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
