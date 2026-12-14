import { Route } from "react-router-dom";

import CartPage from "@/pages/member/cart/CartPage";
import CheckoutPage from "@/pages/member/checkout/CheckoutPage";
import MembershipCheckoutPage from "@/pages/member/membership/MembershipCheckoutPage";
import MembershipSuccessPage from "@/pages/member/membership/MembershipSuccessPage";
import PayPalCancelPage from "@/pages/member/membership/PayPalCancelPage";
import PayPalReturnPage from "@/pages/member/membership/PayPalReturnPage";
import OrderSuccessPage from "@/pages/member/orders/OrderSuccessPage";

import ProtectedRoute from "../guards/ProtectedRoute";

// Luồng mua sắm / thanh toán nằm trong khung website (có navbar + footer) nhưng chỉ Member dùng được.
export function memberRoutes() {
  return (
    <Route element={<ProtectedRoute allowedRoles={["Member"]} />}>
      {/* Giỏ hàng và đơn hàng */}
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders/:id/success" element={<OrderSuccessPage />} />

      {/* Mua gói tập */}
      <Route
        path="/checkout/membership/:planId"
        element={<MembershipCheckoutPage />}
      />
      <Route
        path="/checkout/membership-success"
        element={<MembershipSuccessPage />}
      />

      {/* PayPal redirect về đây - khớp ReturnUrl / CancelUrl trong appsettings của backend */}
      <Route path="/payment/success" element={<PayPalReturnPage />} />
      <Route path="/payment/cancel" element={<PayPalCancelPage />} />
    </Route>
  );
}
