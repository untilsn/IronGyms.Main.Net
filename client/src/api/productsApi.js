import axiosClient from "./axiosClient";

export const productsApi = {
  getAll: (params) =>
    axiosClient.get("/products", { params }).then((res) => res.data),
  getById: (id) => axiosClient.get(`/products/${id}`).then((res) => res.data),
  getReviews: (id, params) =>
    axiosClient
      .get(`/products/${id}/reviews`, { params })
      .then((res) => res.data),
  addReview: (id, payload) =>
    axiosClient
      .post(`/products/${id}/reviews`, payload)
      .then((res) => res.data),
};
