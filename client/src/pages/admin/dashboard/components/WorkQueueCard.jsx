import {
  CalendarDays,
  ChevronRight,
  CreditCard,
  Receipt,
  ShoppingBag,
} from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/utils/cn";

import DashboardPanel from "./DashboardPanel";

// Mỗi dòng dẫn thẳng tới trang xử lý. key = tên trường trong dashboard.queue.
const QUEUE = [
  {
    key: "pendingCodPayments",
    label: "Thanh toán chờ xác nhận",
    hint: "Tiền mặt đã nhận nhưng chưa kích hoạt gói",
    to: "/admin/payments",
    icon: Receipt,
  },
  {
    key: "pendingOrders",
    label: "Đơn hàng mới",
    hint: "Đơn cần xác nhận và chuẩn bị",
    to: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    key: "ptSessionsToday",
    label: "Buổi PT hôm nay",
    hint: "Theo dõi và đánh dấu kết quả",
    to: "/admin/schedules",
    icon: CalendarDays,
  },
  {
    key: "pendingMemberships",
    label: "Gói chờ thanh toán",
    hint: "Hội viên đã đăng ký nhưng chưa thanh toán",
    to: "/admin/memberships",
    icon: CreditCard,
  },
];

export default function WorkQueueCard({ queue, allowedPaths }) {
  // Chỉ hiện việc mà role này thật sự vào được trang xử lý.
  const rows = QUEUE.filter((item) => allowedPaths.has(item.to));
  const total = rows.reduce((sum, item) => sum + (queue[item.key] ?? 0), 0);

  return (
    <DashboardPanel title="Việc cần xử lý">
      <ul>
        {rows.map(({ key, label, hint, to, icon: Icon }) => {
          const count = queue[key] ?? 0;
          return (
            <li
              key={key}
              className="border-b border-base-content/5 last:border-b-0"
            >
              <Link
                to={to}
                className="group flex items-center gap-4 px-5 py-3.5 outline-none transition-colors hover:bg-base-content/5 focus-visible:bg-base-content/5"
              >
                <Icon
                  size={18}
                  className="shrink-0 text-base-content/40 transition-colors group-hover:text-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block truncate text-xs text-base-content/45">
                    {hint}
                  </span>
                </span>
                <span
                  className={cn(
                    "font-display text-xl font-bold tabular-nums",
                    count > 0 ? "text-primary" : "text-base-content/30",
                  )}
                >
                  {count}
                </span>
                <ChevronRight
                  size={16}
                  className="shrink-0 text-base-content/25 transition-colors group-hover:text-primary"
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-base-content/10 px-5 py-3 text-xs text-base-content/40">
        {total === 0
          ? "Không có việc nào đang chờ. 🎉"
          : `${total} việc đang chờ xử lý.`}
      </p>
    </DashboardPanel>
  );
}
