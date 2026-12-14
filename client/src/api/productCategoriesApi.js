import axiosClient from "./axiosClient";

export const productCategoriesApi = {
  getAll: () => axiosClient.get("/product-categories").then((res) => res.data),
};
