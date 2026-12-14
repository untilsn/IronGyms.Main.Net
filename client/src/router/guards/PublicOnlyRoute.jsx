import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { getAdminRedirectTarget } from "@/utils/authRedirect";

const ADMIN_ROLES = ["Admin", "Staff"];

export default function PublicOnlyRoute({ area = "client" }) {
  const { user, isAuthenticated, isChecking } = useAuthStore();
  const location = useLocation();

  if (isChecking) return null;

  if (isAuthenticated) {
    const isAdminUser = ADMIN_ROLES.includes(user?.role);
    // Đăng nhập admin xong store đổi ngay nên redirect xảy ra ở đây: phải tôn trọng trang đang vào dở
    // (location.state.from), không thì luôn rơi về /admin và mất đường dẫn ban đầu.
    if (area === "admin" && isAdminUser)
      return (
        <Navigate
          to={getAdminRedirectTarget(location.state?.from)}
          replace
        />
      );
    if (area === "client" && !isAdminUser) return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
