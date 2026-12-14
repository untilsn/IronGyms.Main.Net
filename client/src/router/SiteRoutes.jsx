import { Route } from "react-router-dom";

import AuthLayout from "@/layouts/auth/AuthLayout";
import SiteLayout from "@/layouts/site/SiteLayout";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";

import PublicOnlyRoute from "./guards/PublicOnlyRoute";
import { accountRoutes } from "./routes/accountRoutes";
import { memberRoutes } from "./routes/memberRoutes";
import { publicRoutes } from "./routes/publicRoutes";

// Toàn bộ website phía người dùng: trang đăng nhập + khung SiteLayout chứa
// trang công khai, luồng mua sắm của Member và khu tài khoản /dashboard.
export default function SiteRoutes() {
  return (
    <Route>
      {/* Đăng nhập / đăng ký: người đã đăng nhập bị đẩy về trang chủ */}
      <Route element={<PublicOnlyRoute area="client" />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<SiteLayout />}>
        {publicRoutes()}
        {memberRoutes()}
        {accountRoutes()}
      </Route>
    </Route>
  );
}
