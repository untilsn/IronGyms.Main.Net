import axiosClient from "../axiosClient";

// API quản trị lượt đăng ký gói tập (Admin + Staff). Khác api/membershipsApi.js (gói của chính hội viên).
export const adminMembershipsApi = {
  // params: search, status (pending|active|upcoming|expired|cancelled), planId, method (Cod|PayPal),
  // from, to, sort, dir, page, pageSize. Trả { items, totalCount, page, pageSize }.
  list: (params) =>
    axiosClient.get("/admin/memberships", { params }).then((res) => res.data),
  summary: () =>
    axiosClient.get("/admin/memberships/summary").then((res) => res.data),
  planOptions: () =>
    axiosClient.get("/admin/memberships/plan-options").then((res) => res.data),
  getById: (id) =>
    axiosClient.get(`/admin/memberships/${id}`).then((res) => res.data),
};
