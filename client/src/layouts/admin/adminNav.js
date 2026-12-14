import {
  CalendarCheck,
  CalendarDays,
  ChartColumn,
  CreditCard,
  Dumbbell,
  History,
  LayoutDashboard,
  Receipt,
  ScanLine,
  ShoppingBag,
  Store,
  Tags,
  TrendingUp,
  Users,
} from "lucide-react";
import { ADMIN_AND_STAFF, ADMIN_ONLY } from "@/utils/adminRoles";

// Nguồn duy nhất cho menu quản trị (sidebar, drawer mobile, breadcrumb).
// roles phải khớp với nhóm route trong router/AdminRoutes.jsx và phân quyền ở backend -
// ẩn mục khỏi menu chỉ để gọn, chặn thật vẫn là route guard + API.
export const adminNavGroups = [
  {
    id: "overview",
    items: [
      {
        label: "Tổng quan",
        description: "Tình hình phòng tập và việc cần xử lý",
        to: "/admin",
        icon: LayoutDashboard,
        end: true,
        roles: ADMIN_AND_STAFF,
      },
    ],
  },
  {
    id: "membership",
    title: "Hội viên",
    items: [
      {
        label: "Hội viên",
        description: "Danh sách, chi tiết và khoá tài khoản hội viên",
        to: "/admin/members",
        icon: Users,
        roles: ADMIN_ONLY,
      },
      {
        label: "Đăng ký gói",
        description: "Các gói tập hội viên đã đăng ký và trạng thái",
        to: "/admin/memberships",
        icon: CalendarCheck,
        roles: ADMIN_AND_STAFF,
      },
      {
        label: "Gói tập",
        description: "Cấu hình giá, thời hạn và buổi PT của từng gói",
        to: "/admin/membership-plans",
        icon: CreditCard,
        roles: ADMIN_ONLY,
      },
      {
        label: "Doanh thu gói",
        description: "Doanh thu, lượt bán và tỷ trọng của từng gói tập",
        to: "/admin/plan-revenue",
        icon: TrendingUp,
        roles: ADMIN_ONLY,
      },
      {
        label: "Thanh toán",
        description: "Giao dịch và xác nhận thanh toán tiền mặt",
        to: "/admin/payments",
        icon: Receipt,
        roles: ADMIN_AND_STAFF,
      },
    ],
  },
  {
    id: "gym",
    title: "Phòng tập",
    items: [
      {
        label: "Check-in tại quầy",
        description: "Quét mã QR hoặc nhập tay để cho hội viên vào",
        to: "/admin/checkins",
        icon: ScanLine,
        end: true,
        roles: ADMIN_AND_STAFF,
      },
      {
        label: "Lịch sử check-in",
        description: "Các lượt vào phòng tập theo ngày",
        to: "/admin/checkins/history",
        icon: History,
        roles: ADMIN_AND_STAFF,
      },
    ],
  },
  {
    id: "training",
    title: "Huấn luyện",
    items: [
      {
        label: "Huấn luyện viên",
        description: "Tài khoản PT và trạng thái hoạt động",
        to: "/admin/trainers",
        icon: Dumbbell,
        roles: ADMIN_ONLY,
      },
      {
        label: "Lịch PT",
        description: "Toàn bộ buổi tập PT đã đặt, huỷ hộ và đánh dấu kết quả",
        to: "/admin/schedules",
        icon: CalendarDays,
        roles: ADMIN_AND_STAFF,
      },
    ],
  },
  {
    id: "shop",
    title: "Cửa hàng",
    items: [
      {
        label: "Sản phẩm",
        description: "Sản phẩm và danh mục bán tại phòng tập",
        to: "/admin/products",
        icon: Store,
        roles: ADMIN_AND_STAFF,
      },
      {
        label: "Danh mục sản phẩm",
        description: "Nhóm sản phẩm hiện ở bộ lọc cửa hàng",
        to: "/admin/product-categories",
        icon: Tags,
        roles: ADMIN_AND_STAFF,
      },
      {
        label: "Đơn hàng",
        description: "Đơn của hội viên: xác nhận, chuẩn bị và hoàn tất",
        to: "/admin/orders",
        icon: ShoppingBag,
        roles: ADMIN_AND_STAFF,
      },
      {
        label: "Doanh thu sản phẩm",
        description: "Doanh thu, số lượng bán và tỷ trọng của từng sản phẩm",
        to: "/admin/product-revenue",
        icon: ChartColumn,
        roles: ADMIN_ONLY,
      },
    ],
  },
];

// Menu theo role: mục không đủ quyền bị ẩn hẳn, nhóm rỗng cũng bỏ luôn.
export const getAdminNavGroups = (role) =>
  adminNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);

// Mục menu khớp với đường dẫn hiện tại (khớp dài nhất thắng) - dùng cho breadcrumb.
export function getAdminPageMeta(pathname) {
  let best = null;

  for (const group of adminNavGroups) {
    for (const item of group.items) {
      const matched = item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to}/`);

      if (matched && (!best || item.to.length > best.item.to.length)) {
        best = { group, item };
      }
    }
  }

  return best;
}
