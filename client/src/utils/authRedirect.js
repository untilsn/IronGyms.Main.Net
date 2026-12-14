// Trang đích sau khi đăng nhập khu quản trị: quay lại đúng trang đang vào dở (ProtectedRoute lưu ở
// location.state.from) nếu nó nằm trong /admin, ngược lại về tổng quan. Không bao giờ chuyển sang trang
// ngoài khu quản trị, và không quay lại chính trang đăng nhập.
export function getAdminRedirectTarget(from) {
  const pathname = from?.pathname;
  const inAdminArea =
    pathname && (pathname === "/admin" || pathname.startsWith("/admin/"));

  if (inAdminArea && pathname !== "/admin/login") {
    return `${pathname}${from.search ?? ""}`;
  }

  return "/admin";
}
