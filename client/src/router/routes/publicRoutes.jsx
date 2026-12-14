import { Route } from "react-router-dom";

import AboutPage from "@/pages/public/about/AboutPage";
import ContactPage from "@/pages/public/contact/ContactPage";
import HomePage from "@/pages/public/home/HomePage";
import PricingPage from "@/pages/public/pricing/PricingPage";
import ProgramsPage from "@/pages/public/programs/ProgramsPage";
import ProductDetailPage from "@/pages/public/shop/ProductDetailPage";
import ShopPage from "@/pages/public/shop/ShopPage";
import TrainersPage from "@/pages/public/trainers/TrainersPage";

// Trang ai cũng xem được, không cần đăng nhập.
export function publicRoutes() {
  return (
    <>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/programs" element={<ProgramsPage />} />
      <Route path="/trainers" element={<TrainersPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/shop/:id" element={<ProductDetailPage />} />
    </>
  );
}
