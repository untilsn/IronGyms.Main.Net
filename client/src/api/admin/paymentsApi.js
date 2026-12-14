import axiosClient from "../axiosClient";

// API thanh toán cho Admin + Staff.
export const adminPaymentsApi = {
  // Staff bấm sau khi thu tiền mặt: giao dịch Success và gói được kích hoạt, xếp ngày nối tiếp.
  confirmCod: (paymentId) =>
    axiosClient
      .put(`/admin/payments/${paymentId}/confirm-cod`)
      .then((res) => res.data),
};
