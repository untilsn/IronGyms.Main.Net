// Role được vào khu quản trị. Phải khớp phân quyền ở backend:
//  - Admin: members, membership-plans, plan-revenue, product-revenue, trainers, maintenance
//  - Admin + Staff: memberships, payments, schedules, orders, products, product-categories
export const ADMIN_ONLY = ["Admin"];
export const ADMIN_AND_STAFF = ["Admin", "Staff"];

export const ADMIN_ROLE_LABEL = {
  Admin: "Quản trị viên",
  Staff: "Nhân viên",
};

// Admin dùng màu chủ đạo (cam), Staff dùng info (xanh lam) để nhìn là phân biệt được ngay.
export const ADMIN_ROLE_BADGE = {
  Admin: { label: "Admin", className: "bg-primary/15 text-primary" },
  Staff: { label: "Staff", className: "bg-info/15 text-info" },
};
