import axiosClient from "../axiosClient";

// Backend nhận sản phẩm dạng multipart/form-data (kèm file ảnh). Bắt buộc ghi đè Content-Type,
// nếu không axios dùng mặc định application/json và biến FormData thành JSON.
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

// API quản trị sản phẩm (Admin + Staff). Khác api/productsApi.js (công khai, chỉ sản phẩm đang bán).
export const adminProductsApi = {
  // Trả cả sản phẩm đã ẩn. params: search, categoryId, isActive, stockStatus, sort, page, pageSize.
  list: (params) =>
    axiosClient.get("/admin/products", { params }).then((res) => res.data),
  summary: () =>
    axiosClient.get("/admin/products/summary").then((res) => res.data),
  // Kèm số liệu bán hàng: soldQuantity, revenue, orderCount.
  getById: (id) =>
    axiosClient.get(`/admin/products/${id}`).then((res) => res.data),
  create: (formData) =>
    axiosClient
      .post("/admin/products", formData, multipart)
      .then((res) => res.data),
  update: (id, formData) =>
    axiosClient
      .put(`/admin/products/${id}`, formData, multipart)
      .then((res) => res.data),
  // Bật/tắt bán mà không phải gửi lại cả form.
  setStatus: (id, isActive) =>
    axiosClient
      .put(`/admin/products/${id}/status`, { isActive })
      .then((res) => res.data),
};

export const adminProductCategoriesApi = {
  // Trả cả danh mục đã ẩn, kèm productCount (số sản phẩm đang bán).
  list: () =>
    axiosClient.get("/admin/product-categories").then((res) => res.data),
  getById: (id) =>
    axiosClient.get(`/admin/product-categories/${id}`).then((res) => res.data),
  create: (payload) =>
    axiosClient
      .post("/admin/product-categories", payload)
      .then((res) => res.data),
  update: (id, payload) =>
    axiosClient
      .put(`/admin/product-categories/${id}`, payload)
      .then((res) => res.data),
};
