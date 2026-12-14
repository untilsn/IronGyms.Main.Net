import { Link } from "react-router-dom";
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  CreditCard,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { cn } from "@/utils/cn";

// Check-in sẽ thêm lại khi backend có CheckInController.
const ACTIONS = [
  {
    label: "Đặt lịch PT",
    description: "Đặt buổi tập với huấn luyện viên",
    to: "/dashboard/schedule",
    icon: CalendarDays,
    roles: ["Member"],
    highlight: true,
  },
  {
    label: "Gia hạn gói",
    description: "Xem bảng giá các gói tập",
    to: "/pricing",
    icon: CreditCard,
    roles: ["Member"],
  },
  {
    label: "Cửa hàng",
    description: "Đồ tập và dinh dưỡng",
    to: "/shop",
    icon: ShoppingBag,
    roles: ["Member"],
  },
  {
    label: "Giỏ hàng",
    description: "Sản phẩm bạn đã chọn",
    to: "/cart",
    icon: ShoppingCart,
    roles: ["Member"],
  },
  {
    label: "Đơn hàng",
    description: "Theo dõi và huỷ đơn đã đặt",
    to: "/dashboard/orders",
    icon: Receipt,
    roles: ["Member"],
  },
  {
    label: "Lịch dạy",
    description: "Các buổi hội viên đã đặt với bạn",
    to: "/dashboard/trainer/schedule",
    icon: CalendarCheck,
    roles: ["Trainer"],
    highlight: true,
  },
  {
    label: "Giờ rảnh",
    description: "Khung giờ bạn nhận lịch",
    to: "/dashboard/trainer/availability",
    icon: Clock,
    roles: ["Trainer"],
  },
  {
    label: "Cập nhật hồ sơ",
    description: "Thông tin và địa chỉ",
    to: "/dashboard/profile",
    icon: UserRound,
    roles: ["Trainer"],
  },
];

export default function QuickActionsGrid({ role }) {
  const actions = ACTIONS.filter((a) => a.roles.includes(role));

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {actions.map(({ label, description, to, icon: Icon, highlight }) => (
        <Link
          key={to}
          to={to}
          className={cn(
            "group flex flex-col gap-3 rounded-box border p-4 transition-all hover:-translate-y-0.5",
            highlight
              ? "border-primary/40 bg-primary/10 hover:border-primary"
              : "border-base-content/10 bg-base-200 hover:border-primary/40 hover:bg-base-300",
          )}
        >
          <span
            className={cn(
              "flex size-10 items-center justify-center rounded-full",
              highlight
                ? "bg-primary text-primary-content"
                : "bg-primary/10 text-primary",
            )}
          >
            <Icon size={18} />
          </span>
          <span>
            <span className="block font-display text-sm font-bold tracking-wide uppercase">
              {label}
            </span>
            <span className="mt-0.5 block text-xs text-base-content/50">
              {description}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
