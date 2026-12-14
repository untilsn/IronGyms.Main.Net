import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";

import { adminAuthApi } from "@/api/admin/authApi";
import { completeAuthFlow } from "@/hooks/useAuth";
import { getAdminRedirectTarget } from "@/utils/authRedirect";
import { notify } from "@/utils/toast";

// Đăng nhập khu quản trị. Không toast lỗi ở đây: trang đăng nhập hiển thị thẳng thông báo của server
// ngay trên form (sai mật khẩu, tài khoản bị khoá, tài khoản không có quyền truy cập khu vực này...).
export function useAdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: async (payload) => {
      const authResponse = await adminAuthApi.login(payload);
      return completeAuthFlow(authResponse, "admin");
    },
    onSuccess: (user) => {
      notify.success(`Xin chào, ${user.fullName || user.email}!`);
      navigate(getAdminRedirectTarget(location.state?.from), { replace: true });
    },
  });
}
