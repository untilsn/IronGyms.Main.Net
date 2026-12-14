import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { profileApi } from "@/api/profileApi";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/api/authApi";
import { adminAuthApi } from "@/api/admin/authApi";
import { notify } from "@/utils/toast";

const ADMIN_ROLES = ["Admin", "Staff"];

// area: "client" (đăng nhập qua /login) hoặc "admin" (qua /admin/login) - xem useAuthStore.
export async function completeAuthFlow(authResponse, area = "client") {
  useAuthStore.getState().setAccessToken(authResponse.accessToken, area);
  const user = await profileApi.getMe();
  useAuthStore
    .getState()
    .setAuth({ accessToken: authResponse.accessToken, user, area });
  return user;
}

function navigateByRole(navigate, user) {
  navigate(ADMIN_ROLES.includes(user.role) ? "/admin" : "/");
}

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  return useMutation({
    mutationFn: async (payload) => {
      const authResponse = await authApi.login(payload);
      return completeAuthFlow(authResponse);
    },
    onSuccess: (user) => {
      notify.success(`Chào mừng trở lại, ${user.fullName || user.email}!`);
      if (from)
        navigate(`${from.pathname}${from.search ?? ""}`, { replace: true });
      else navigateByRole(navigate, user);
    },
    onError: (error) => notify.apiError(error, "Sai email hoặc mật khẩu"),
  });
}

// Đăng nhập Google (chỉ Member). Nhận authorization code từ popup Google, backend đổi lấy phiên
// đăng nhập; phần còn lại giống useLogin: lấy profile, rồi quay lại trang đang vào dở hoặc về trang chủ.
export function useGoogleAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  return useMutation({
    mutationFn: async (code) => {
      const authResponse = await authApi.googleLogin(code);
      return completeAuthFlow(authResponse);
    },
    onSuccess: (user) => {
      notify.success(`Chào mừng, ${user.fullName || user.email}!`);
      navigate(from ? `${from.pathname}${from.search ?? ""}` : "/", {
        replace: true,
      });
    },
    onError: (error) => notify.apiError(error, "Đăng nhập Google thất bại"),
  });
}

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) => {
      const authResponse = await authApi.register(payload);
      return completeAuthFlow(authResponse);
    },
    onSuccess: () => {
      notify.success("Đăng ký thành công, chào mừng bạn đến với IronGyms!");
      navigate("/");
    },
    onError: (error) => notify.apiError(error, "Đăng ký thất bại"),
  });
}

export function useLogout() {
  const navigate = useNavigate();

  return useMutation({
    // Phải thu hồi refresh token ở đúng cửa đã đăng nhập (cookie của hai cửa tách biệt).
    mutationFn: () =>
      useAuthStore.getState().area === "admin"
        ? adminAuthApi.logout()
        : authApi.logout(),
    onSuccess: () => notify.success("Đã đăng xuất"),
    onError: (error) => notify.apiError(error, "Đăng xuất thất bại"),
    onSettled: () => {
      // Đọc area trước khi clearAuth() (clearAuth đưa area về "client").
      const wasAdminSession = useAuthStore.getState().area === "admin";
      useAuthStore.getState().clearAuth();
      navigate(wasAdminSession ? "/admin/login" : "/");
    },
  });
}
