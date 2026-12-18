import { Images } from "@/assets/images";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Outlet } from "react-router-dom";

// Để trống thì nút Google tự báo "chưa cấu hình" thay vì lỗi khó hiểu.
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

export default function AuthLayout() {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4"
      style={{ backgroundImage: `url(${Images.authBg})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70" />
      <div className="relative z-10 w-full max-w-[400px] py-10">
        <div>
          {/* Provider đặt ở đây (không ở main.jsx) để script Google chỉ tải trên /login và /register. */}
          <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <Outlet />
          </GoogleOAuthProvider>
        </div>
      </div>
    </div>
  );
}
