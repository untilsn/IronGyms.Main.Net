import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";

// allowedRoles: mảng role được phép, vd ["Member"] hoặc ["Admin", "Staff"].
// loginPath: nơi chuyển tới khi chưa đăng nhập (khu quản trị dùng "/admin/login").
function ProtectedRoute({ allowedRoles, loginPath = "/login" }) {
  const { accessToken, user, isChecking, isAuthenticated } = useAuthStore();
  const location = useLocation();

  // Chờ App.jsx xác minh xong phiên đăng nhập (refresh + lấy profile) trước khi quyết định
  // redirect - thiếu bước này sẽ đá nhầm về /login lúc F5 dù thật ra vẫn còn đăng nhập.
  if (isChecking) return null;

  if (!isAuthenticated)
    return <Navigate to={loginPath} replace state={{ from: location }} />;

  if (!accessToken) {
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
