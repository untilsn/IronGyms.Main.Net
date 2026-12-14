import {
  CalendarCheck,
  CalendarDays,
  Clock,
  CreditCard,
  History,
  LayoutDashboard,
  Receipt,
  ScanLine,
  UserRound,
} from "lucide-react";

// Nguồn duy nhất cho menu tài khoản (sidebar, tab mobile, dropdown navbar).
// enabled: false -> sidebar hiện mờ kèm nhãn "Sắp có", các nơi khác ẩn hẳn (không có link chết).
// Làm xong trang nào thì đổi enabled: true và thêm route tương ứng trong router/routes/accountRoutes.jsx.
export const accountNavGroups = [
  {
    id: "overview",
    items: [
      {
        label: "Tổng quan",
        description: "Tình trạng gói tập và hoạt động gần đây",
        to: "/dashboard",
        icon: LayoutDashboard,
        end: true,
        roles: ["Member", "Trainer"],
        enabled: true,
      },
    ],
  },
  {
    id: "account",
    title: "Tài khoản",
    items: [
      {
        label: "Hồ sơ",
        description: "Thông tin cá nhân, địa chỉ, mật khẩu",
        to: "/dashboard/profile",
        icon: UserRound,
        roles: ["Member", "Trainer"],
        enabled: true,
      },
    ],
  },
  {
    id: "training",
    title: "Tập luyện",
    items: [
      {
        label: "Gói tập",
        description: "Gói đang dùng, ngày hết hạn và gia hạn",
        to: "/dashboard/membership",
        icon: CreditCard,
        roles: ["Member"],
        enabled: true,
      },
      {
        label: "Lịch tập",
        description: "Đặt buổi tập với huấn luyện viên (PT)",
        to: "/dashboard/schedule",
        icon: CalendarDays,
        roles: ["Member"],
        enabled: true,
      },
      {
        label: "Check-in",
        description: "Mã QR để vào phòng tập",
        to: "/dashboard/checkin",
        icon: ScanLine,
        end: true,
        roles: ["Member"],
        enabled: true,
      },
      {
        label: "Lịch sử check-in",
        description: "Các lần bạn đã đến phòng tập",
        to: "/dashboard/checkin/history",
        icon: History,
        roles: ["Member"],
        enabled: true,
      },
    ],
  },
  {
    id: "teaching",
    title: "Huấn luyện",
    items: [
      {
        label: "Lịch dạy",
        description: "Các buổi tập hội viên đã đặt với bạn",
        to: "/dashboard/trainer/schedule",
        icon: CalendarCheck,
        roles: ["Trainer"],
        enabled: true,
      },
      {
        label: "Giờ rảnh",
        description: "Khung giờ bạn nhận lịch trong tuần",
        to: "/dashboard/trainer/availability",
        icon: Clock,
        roles: ["Trainer"],
        enabled: true,
      },
    ],
  },
  {
    id: "shopping",
    title: "Mua sắm",
    items: [
      {
        label: "Đơn hàng",
        description: "Theo dõi, xem chi tiết và huỷ đơn đã đặt",
        to: "/dashboard/orders",
        icon: Receipt,
        roles: ["Member"],
        enabled: true,
      },
    ],
  },
];

// Sidebar dùng hàm này: giữ cả mục "sắp có" để người dùng thấy lộ trình tính năng.
export const getAccountGroups = (role) =>
  accountNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);

// Tab mobile và dropdown navbar dùng hàm này: chỉ các mục đã làm xong.
export const getAccountNav = (role) =>
  getAccountGroups(role)
    .flatMap((group) => group.items)
    .filter((item) => item.enabled);
