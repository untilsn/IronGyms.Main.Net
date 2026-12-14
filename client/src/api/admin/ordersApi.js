import axiosClient from "../axiosClient";

// API quản trị đơn hàng (Admin + Staff). Khác api/ordersApi.js (đơn của chính hội viên).
export const adminOrdersApi = {
  // params: status, search, fulfillment, payment (awaiting|paid), from, to, sort, page, pageSize.
  list: (params) =>
    axiosClient.get("/admin/orders", { params }).then((res) => res.data),
  summary: () => axiosClient.get("/admin/orders/summary").then((res) => res.data),
  getById: (id) => axiosClient.get(`/admin/orders/${id}`).then((res) => res.data),
  // Trả ApiResult { message, data }. status: Confirmed | Ready | Completed | Cancelled.
  updateStatus: (id, status) =>
    axiosClient.put(`/admin/orders/${id}/status`, { status }).then((res) => res.data),
  // Xác nhận đã thu tiền COD: thanh toán Success và đơn Completed.
  confirmCod: (id) =>
    axiosClient.put(`/admin/orders/${id}/confirm-cod`).then((res) => res.data),
};
