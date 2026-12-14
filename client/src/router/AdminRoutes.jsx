import { lazy } from "react";
import { Route } from "react-router-dom";

import AdminLayout from "@/layouts/admin/AdminLayout";
import AdminLoginPage from "@/pages/auth/AdminLoginPage";
import { ADMIN_AND_STAFF, ADMIN_ONLY } from "@/utils/adminRoles";

import AdminRoleRoute from "./guards/AdminRoleRoute";
import ProtectedRoute from "./guards/ProtectedRoute";
import PublicOnlyRoute from "./guards/PublicOnlyRoute";

// Dashboard
const AdminDashboardPage = lazy(
  () => import("@/pages/admin/AdminDashboardPage"),
);

// Members
const AdminMembersPage = lazy(
  () => import("@/pages/admin/members/AdminMembersPage"),
);
const AdminMemberDetailPage = lazy(
  () => import("@/pages/admin/members/MemberDetailPage"),
);

// Memberships
const AdminMembershipsPage = lazy(
  () => import("@/pages/admin/memberships/AdminMembershipsPage"),
);
const AdminMembershipDetailPage = lazy(
  () => import("@/pages/admin/memberships/MembershipDetailPage"),
);
const AdminMembershipPlansPage = lazy(
  () => import("@/pages/admin/membership-plans/AdminMembershipPlansPage"),
);
const MembershipPlanDetailPage = lazy(
  () => import("@/pages/admin/membership-plans/MembershipPlanDetailPage"),
);

// Plan revenue
const AdminPlanRevenuePage = lazy(
  () => import("@/pages/admin/plan-revenue/AdminPlanRevenuePage"),
);

// Product revenue
const AdminProductRevenuePage = lazy(
  () => import("@/pages/admin/product-revenue/AdminProductRevenuePage"),
);
const ProductRevenueDetailPage = lazy(
  () => import("@/pages/admin/product-revenue/ProductRevenueDetailPage"),
);

// Payments
const AdminPaymentsPage = lazy(
  () => import("@/pages/admin/payments/AdminPaymentsPage"),
);

// Check-ins
const CheckInKioskPage = lazy(
  () => import("@/pages/admin/checkins/CheckInKioskPage"),
);
const CheckInHistoryPage = lazy(
  () => import("@/pages/admin/checkins/CheckInHistoryPage"),
);

// Trainers
const AdminTrainersPage = lazy(
  () => import("@/pages/admin/trainers/AdminTrainersPage"),
);
const AdminTrainerCreatePage = lazy(
  () => import("@/pages/admin/trainers/TrainerCreatePage"),
);
const AdminTrainerDetailPage = lazy(
  () => import("@/pages/admin/trainers/TrainerDetailPage"),
);
const AdminTrainerEditPage = lazy(
  () => import("@/pages/admin/trainers/TrainerEditPage"),
);

// Schedules
const AdminSchedulesPage = lazy(
  () => import("@/pages/admin/schedules/AdminSchedulesPage"),
);

// Products
const AdminProductsPage = lazy(
  () => import("@/pages/admin/products/AdminProductsPage"),
);
const AdminProductCreatePage = lazy(
  () => import("@/pages/admin/products/ProductCreatePage"),
);
const AdminProductDetailPage = lazy(
  () => import("@/pages/admin/products/ProductDetailPage"),
);
const AdminProductEditPage = lazy(
  () => import("@/pages/admin/products/ProductEditPage"),
);

// Product categories
const AdminProductCategoriesPage = lazy(
  () => import("@/pages/admin/product-categories/AdminProductCategoriesPage"),
);
const AdminProductCategoryCreatePage = lazy(
  () => import("@/pages/admin/product-categories/ProductCategoryCreatePage"),
);
const AdminProductCategoryDetailPage = lazy(
  () => import("@/pages/admin/product-categories/ProductCategoryDetailPage"),
);
const AdminProductCategoryEditPage = lazy(
  () => import("@/pages/admin/product-categories/ProductCategoryEditPage"),
);

// Orders
const AdminOrdersPage = lazy(
  () => import("@/pages/admin/orders/AdminOrdersPage"),
);
const AdminOrdersDetailPage = lazy(
  () => import("@/pages/admin/orders/OrderDetailPage"),
);

// Not found
const AdminNotFoundPage = lazy(
  () => import("@/pages/admin/common/AdminNotFoundPage"),
);

export default function AdminRoutes() {
  return (
    <>
      {/* Đăng nhập quản trị */}
      <Route element={<PublicOnlyRoute area="admin" />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      {/* Chỉ Admin và Staff đã đăng nhập mới vào được khu quản trị */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={ADMIN_AND_STAFF}
            loginPath="/admin/login"
          />
        }
      >
        <Route path="/admin" element={<AdminLayout />}>
          {/* Dashboard */}
          <Route index element={<AdminDashboardPage />} />

          {/* Chỉ Admin */}
          <Route element={<AdminRoleRoute allowedRoles={ADMIN_ONLY} />}>
            {/* Hội viên */}
            <Route path="members" element={<AdminMembersPage />} />
            <Route path="members/:id" element={<AdminMemberDetailPage />} />

            {/* Gói hội viên */}
            <Route
              path="membership-plans"
              element={<AdminMembershipPlansPage />}
            />
            <Route
              path="membership-plans/:id"
              element={<MembershipPlanDetailPage />}
            />

            {/* Doanh thu gói tập */}
            <Route path="plan-revenue" element={<AdminPlanRevenuePage />} />

            {/* Doanh thu sản phẩm */}
            <Route
              path="product-revenue"
              element={<AdminProductRevenuePage />}
            />
            <Route
              path="product-revenue/:id"
              element={<ProductRevenueDetailPage />}
            />

            {/* Huấn luyện viên */}
            <Route path="trainers" element={<AdminTrainersPage />} />
            <Route path="trainers/new" element={<AdminTrainerCreatePage />} />
            <Route path="trainers/:id" element={<AdminTrainerDetailPage />} />
            <Route
              path="trainers/:id/edit"
              element={<AdminTrainerEditPage />}
            />
            <Route path="schedules" element={<AdminSchedulesPage />} />
          </Route>

          {/* Admin và Staff */}

          {/* Quản lý hội viên đang sử dụng gói */}
          <Route path="memberships" element={<AdminMembershipsPage />} />
          <Route
            path="memberships/:id"
            element={<AdminMembershipDetailPage />}
          />

          {/* Thanh toán */}
          <Route path="payments" element={<AdminPaymentsPage />} />

          {/* Check-in */}
          <Route path="checkins" element={<CheckInKioskPage />} />
          <Route path="checkins/history" element={<CheckInHistoryPage />} />

          {/* Lịch tập */}
          <Route path="schedules" element={<AdminSchedulesPage />} />

          {/* Sản phẩm */}
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<AdminProductCreatePage />} />
          <Route path="products/:id" element={<AdminProductDetailPage />} />
          <Route path="products/:id/edit" element={<AdminProductEditPage />} />

          {/* Danh mục sản phẩm */}
          <Route
            path="product-categories"
            element={<AdminProductCategoriesPage />}
          />
          <Route
            path="product-categories/new"
            element={<AdminProductCategoryCreatePage />}
          />
          <Route
            path="product-categories/:id"
            element={<AdminProductCategoryDetailPage />}
          />
          <Route
            path="product-categories/:id/edit"
            element={<AdminProductCategoryEditPage />}
          />

          {/* Đơn hàng */}
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:id" element={<AdminOrdersDetailPage />} />

          {/* Trang không tồn tại trong khu quản trị */}
          <Route path="*" element={<AdminNotFoundPage />} />
        </Route>
      </Route>
    </>
  );
}
