import axiosClient from "../axiosClient";

// Báo cáo doanh thu sản phẩm (chỉ Admin). from/to dạng YYYY-MM-DD theo giờ VN, bỏ trống = toàn thời gian.
export const adminProductRevenueApi = {
  // Trả { summary, series, categories, products }: mọi sản phẩm kể cả sản phẩm chưa bán được.
  overview: (params) =>
    axiosClient
      .get("/admin/product-revenue", { params })
      .then((res) => res.data),

  // Trả { productId, productName, ..., summary, series } của một sản phẩm.
  detail: (id, params) =>
    axiosClient
      .get(`/admin/product-revenue/${id}`, { params })
      .then((res) => res.data),

  // Các dòng bán của sản phẩm, mới nhất trước. params: from, to, status (paid|pending|returned), page, pageSize.
  sales: (id, params) =>
    axiosClient
      .get(`/admin/product-revenue/${id}/sales`, { params })
      .then((res) => res.data),
};
