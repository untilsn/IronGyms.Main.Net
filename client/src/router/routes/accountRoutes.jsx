import { Navigate, Route } from "react-router-dom";

import AccountLayout from "@/layouts/account/AccountLayout";
import DashboardOverviewPage from "@/pages/account/dashboard/DashboardOverviewPage";
import ProfilePage from "@/pages/account/profile/ProfilePage";
import CheckInHistoryPage from "@/pages/member/checkin/CheckInHistoryPage";
import CheckInPage from "@/pages/member/checkin/CheckInPage";
import MembershipPage from "@/pages/member/membership/MembershipPage";
import OrderDetailPage from "@/pages/member/orders/OrderDetailPage";
import OrdersPage from "@/pages/member/orders/OrdersPage"; 
import BookSchedulePage from "@/pages/member/schedule/BookSchedulePage";
import SchedulePage from "@/pages/member/schedule/SchedulePage";
import AvailabilityPage from "@/pages/trainer/availability/AvailabilityPage";
import TrainerSchedulePage from "@/pages/trainer/schedule/TrainerSchedulePage";

import ProtectedRoute from "../guards/ProtectedRoute";

// Khu tài khoản /dashboard: Member và Trainer dùng chung khung (AccountLayout), mỗi bên một nhóm trang.
export function accountRoutes() {
  return (
    <Route element={<ProtectedRoute allowedRoles={["Member", "Trainer"]} />}>
      <Route path="/dashboard" element={<AccountLayout />}>
        {/* Dùng chung */}
        <Route index element={<DashboardOverviewPage />} />
        <Route path="profile" element={<ProfilePage />} />

        {/* Chỉ Member */}
        <Route element={<ProtectedRoute allowedRoles={["Member"]} />}>
          <Route path="membership" element={<MembershipPage />} />
          <Route path="checkin" element={<CheckInPage />} />
          <Route path="checkin/history" element={<CheckInHistoryPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="schedule/book" element={<BookSchedulePage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          {/* Đường dẫn cũ */}
          <Route
            path="payments"
            element={<Navigate to="/dashboard/orders" replace />}
          />
        </Route>

        {/* Chỉ Trainer */}
        <Route element={<ProtectedRoute allowedRoles={["Trainer"]} />}>
          <Route path="trainer/schedule" element={<TrainerSchedulePage />} />
          <Route
            path="trainer/availability"
            element={<AvailabilityPage />}
          />
        </Route>
      </Route>
    </Route>
  );
}
