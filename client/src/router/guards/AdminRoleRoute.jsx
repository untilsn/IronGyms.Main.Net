import { Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import AdminForbiddenPage from "@/pages/admin/common/AdminForbiddenPage";

// Chặn theo role BÊN TRONG khu quản trị. Khác ProtectedRoute (đá về trang chủ): Staff vào nhầm trang
// chỉ-Admin vẫn ở lại khung quản trị và thấy thông báo 403, không bị văng ra ngoài.
export default function AdminRoleRoute({ allowedRoles }) {
  const role = useAuthStore((state) => state.user?.role);

  return allowedRoles.includes(role) ? <Outlet /> : <AdminForbiddenPage />;
}
