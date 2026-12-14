import axiosClient from "../axiosClient";

// API quản trị huấn luyện viên (chỉ Admin). Khác api/trainersApi.js (công khai + PT tự phục vụ).
export const adminTrainersApi = {
  // params: search, accountStatus (active|locked), availability (set|none), sort, dir, page, pageSize.
  // Trả { items, totalCount, page, pageSize }.
  list: (params) =>
    axiosClient.get("/admin/trainers", { params }).then((res) => res.data),
  // { total, active, locked, noAvailability } cho các ô lọc nhanh đầu trang.
  summary: () =>
    axiosClient.get("/admin/trainers/summary").then((res) => res.data),
  // Kèm stats, availability (giờ rảnh cả tuần) và upcomingSessions (5 buổi gần nhất).
  getById: (id) =>
    axiosClient.get(`/admin/trainers/${id}`).then((res) => res.data),
  create: (payload) =>
    axiosClient.post("/admin/trainers", payload).then((res) => res.data),
  update: (id, payload) =>
    axiosClient.put(`/admin/trainers/${id}`, payload).then((res) => res.data),
  // Khoá PT: thu hồi phiên đăng nhập và huỷ (hoàn buổi) các buổi sắp tới.
  setStatus: (id, isActive) =>
    axiosClient
      .put(`/admin/trainers/${id}/status`, { isActive })
      .then((res) => res.data),
};
