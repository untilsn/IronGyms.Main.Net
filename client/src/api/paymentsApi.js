import axiosClient from "./axiosClient";

export const paymentsApi = {
  getByMembership: (membershipId) =>
    axiosClient
      .get(`/payments/membership/${membershipId}`)
      .then((res) => res.data),
  // Lịch sử thanh toán các đơn hàng (sản phẩm) của Member đang đăng nhập.
  getMyOrderPayments: (params) =>
    axiosClient.get("/payments/orders", { params }).then((res) => res.data),
  // Cấu hình công khai để nạp PayPal SDK (clientId, môi trường, tỷ giá, tài khoản sandbox dùng chung).
  getPayPalConfig: () =>
    axiosClient.get("/payments/paypal/config").then((res) => res.data),
  // Tạo phiên PayPal mới cho đơn hàng đang chờ thanh toán. Trả { paypalOrderId }.
  createPayPalOrder: (paymentId) =>
    axiosClient
      .post(`/payments/${paymentId}/paypal-order`)
      .then((res) => res.data),
  // Member gọi sau khi PayPal báo đã duyệt thanh toán (popup đóng, hoặc redirect về). Trả ApiResult { message, data }.
  capturePayPal: (paymentId) =>
    axiosClient
      .put(`/payments/${paymentId}/capture-paypal`)
      .then((res) => res.data),
};
