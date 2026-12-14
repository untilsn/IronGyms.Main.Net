import axiosClient from "../axiosClient";

// Báo cáo doanh thu theo gói tập (chỉ Admin).
export const adminPlanRevenueApi = {
  // params: { from, to } dạng YYYY-MM-DD (giờ VN). Trả mảng mọi gói kể cả gói chưa bán được.
  list: (params) =>
    axiosClient.get("/admin/plan-revenue", { params }).then((res) => res.data),
};
