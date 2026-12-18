import axiosClient from "../axiosClient";

// Số liệu trang Tổng quan (Admin + Staff). Với Staff, phần doanh thu trả về null.
export const adminDashboardApi = {
  get: () => axiosClient.get("/admin/dashboard").then((res) => res.data),
};
