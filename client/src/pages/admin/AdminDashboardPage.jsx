import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CreditCard,
  ChevronRight,
  Receipt,
  ShoppingBag,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminStatTile from "@/components/admin/AdminStatTile";
import { getAdminNavGroups } from "@/layouts/admin/adminNav";
import { useAuthStore } from "@/store/useAuthStore";
import { ADMIN_ONLY } from "@/utils/adminRoles";
import { VN_TZ } from "@/utils/scheduleTime";

const todayFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VN_TZ,
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

// roles: chỉ hiện ô cho role được phép (doanh thu chỉ dành cho Admin).
const STAT_TILES = [
  {
    label: "Hội viên đang hoạt động",
    hint: "Có gói Active còn hạn",
    tone: "primary",
  },
  {
    label: "Doanh thu tháng này",
    hint: "Các giao dịch đã thành công",
    tone: "success",
    roles: ADMIN_ONLY,
  },
  { label: "Check-in hôm nay", hint: "Số lượt vào phòng tập", tone: "info" },
  {
    label: "Gói sắp hết hạn",
    hint: "Trong 7 ngày tới",
    tone: "warning",
  },
];

// Hàng đợi việc cần xử lý: mỗi dòng dẫn thẳng tới trang xử lý.
const QUEUE = [
  {
    label: "Thanh toán chờ xác nhận",
    hint: "Tiền mặt đã nhận nhưng chưa kích hoạt gói",
    to: "/admin/payments",
    icon: Receipt,
  },
  {
    label: "Đơn hàng mới",
    hint: "Đơn cần xác nhận và chuẩn bị",
    to: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Buổi PT hôm nay",
    hint: "Theo dõi và đánh dấu kết quả",
    to: "/admin/schedules",
    icon: CalendarDays,
  },
  {
    label: "Gói chờ thanh toán",
    hint: "Hội viên đã đăng ký nhưng chưa thanh toán",
    to: "/admin/memberships",
    icon: CreditCard,
  },
];

function Panel({ title, children }) {
  return (
    <section className="rounded-box border border-base-content/10 bg-base-200">
      <h2 className="border-b border-base-content/10 px-5 py-3 font-display text-xs font-bold tracking-widest uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;

  // Chỉ hiện lối tắt tới những trang mà role này thật sự vào được.
  const allowedPaths = useMemo(
    () =>
      new Set(
        getAdminNavGroups(role).flatMap((group) =>
          group.items.map((item) => item.to),
        ),
      ),
    [role],
  );

  const tiles = STAT_TILES.filter((tile) => !tile.roles || tile.roles.includes(role));
  const queue = QUEUE.filter((item) => allowedPaths.has(item.to));

  return (
    <>
      <AdminPageHeader
        title="Tổng quan"
        description={`Xin chào${user?.fullName ? `, ${user.fullName}` : ""}. Đây là tình hình phòng tập hôm nay.`}
        actions={
          <p className="self-end text-sm text-base-content/50 capitalize">
            {todayFormatter.format(new Date())}
          </p>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <AdminStatTile key={tile.label} {...tile} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="Việc cần xử lý">
          <ul>
            {queue.map(({ label, hint, to, icon: Icon }) => (
              <li
                key={to}
                className="border-b border-base-content/5 last:border-b-0"
              >
                <Link
                  to={to}
                  className="group flex items-center gap-4 px-5 py-3.5 outline-none transition-colors hover:bg-base-content/5 focus-visible:bg-base-content/5"
                >
                  <Icon size={18} className="shrink-0 text-base-content/40 transition-colors group-hover:text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{label}</span>
                    <span className="block truncate text-xs text-base-content/45">
                      {hint}
                    </span>
                  </span>
                  <span className="font-display text-xl font-bold text-base-content/30 tabular-nums">
                    —
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-base-content/25 transition-colors group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="border-t border-base-content/10 px-5 py-3 text-xs text-base-content/40">
            Số lượng sẽ hiển thị khi kết nối dữ liệu.
          </p>
        </Panel>

        <Panel title="Hoạt động gần đây">
          <div aria-hidden="true" className="space-y-4 p-5">
            {[72, 58, 84, 46, 66].map((width, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="size-2 shrink-0 rounded-full bg-base-300" />
                <span
                  style={{ width: `${width}%` }}
                  className="h-2.5 rounded-full bg-base-300 motion-safe:animate-pulse"
                />
              </div>
            ))}
          </div>
          <p className="border-t border-base-content/10 px-5 py-3 text-xs text-base-content/40">
            Dòng thời gian check-in, thanh toán và đăng ký gói sẽ hiển thị ở đây.
          </p>
        </Panel>
      </div>
    </>
  );
}
