import axiosClient from "./axiosClient";

export const ordersApi = {
  checkout: (payload) =>
    axiosClient.post("/orders/checkout", payload).then((res) => res.data),
  getMyOrders: (params) =>
    axiosClient.get("/orders", { params }).then((res) => res.data),
  getMyOrderById: (id) =>
    axiosClient.get(`/orders/${id}`).then((res) => res.data),
  cancel: (id) =>
    axiosClient.post(`/orders/${id}/cancel`).then((res) => res.data),
};
