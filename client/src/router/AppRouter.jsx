import { Route, Routes } from "react-router-dom";
import SiteRoutes from "./SiteRoutes";
import AdminRoutes from "./AdminRoutes";
import NotFoundPage from "@/pages/public/common/NotFoundPage";

export default function AppRoutes() {
  return (
    <Routes>
      {SiteRoutes()}
      {AdminRoutes()}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
