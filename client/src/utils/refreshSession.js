import { authApi } from "@/api/authApi";
import { adminAuthApi } from "@/api/admin/authApi";

// Khôi phục phiên lúc mở trang / F5: trả về { accessToken, area } hoặc ném lỗi nếu không còn phiên nào.
//
// Ở /admin/* thử phiên admin (cookie riêng) trước. Nếu không có thì thử tiếp phiên client, vì admin đăng nhập
// qua /login chung vẫn có refresh token hợp lệ ở cookie client - bỏ bước này sẽ làm họ bị đăng xuất
// mỗi lần F5 trong khu quản trị. Ở các đường dẫn khác chỉ dùng phiên client.
export async function refreshSession(pathname) {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    try {
      const { accessToken } = await adminAuthApi.refresh();
      return { accessToken, area: "admin" };
    } catch {
      // Chưa có phiên admin riêng -> thử phiên client bên dưới.
    }
  }

  const { accessToken } = await authApi.refresh();
  return { accessToken, area: "client" };
}
