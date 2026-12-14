import axiosClient from "../axiosClient";

// Cửa đăng nhập riêng của khu quản trị: chỉ Admin/Staff đăng nhập được (server trả 403 với role khác),
// refresh token nằm ở cookie httpOnly riêng "adminRefreshToken" (Path /api/admin/auth) nên không đụng
// cookie của phiên Member/Trainer. Refresh và logout phải dùng đúng cặp này cho phiên admin.
export const adminAuthApi = {
  login: (payload) =>
    axiosClient.post("/admin/auth/login", payload).then((res) => res.data),
  refresh: () =>
    axiosClient.post("/admin/auth/refresh").then((res) => res.data),
  logout: () => axiosClient.post("/admin/auth/logout").then((res) => res.data),
};
