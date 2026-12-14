import axiosClient from "./axiosClient";

export const cartApi = {
  getCart: () => axiosClient.get("/cart").then((res) => res.data),
  addItem: (payload) =>
    axiosClient.post("/cart/items", payload).then((res) => res.data),
  updateQuantity: (productId, quantity) =>
    axiosClient
      .put(`/cart/items/${productId}`, { quantity })
      .then((res) => res.data),
  removeItem: (productId) =>
    axiosClient.delete(`/cart/items/${productId}`).then((res) => res.data),
  clearCart: () => axiosClient.delete("/cart").then((res) => res.data),
};
