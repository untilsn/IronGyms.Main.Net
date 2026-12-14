import axiosClient from "../axiosClient";

// API quản trị gói tập (Admin). Khác api/membershipPlansApi.js (công khai, chỉ gói đang bán).
export const adminMembershipPlansApi = {
  // Trả cả gói đã ngừng bán, kèm activeMemberCount (số hội viên đang dùng).
  list: (params) =>
    axiosClient
      .get("/admin/membership-plans", { params })
      .then((res) => res.data),
  getById: (id) =>
    axiosClient.get(`/admin/membership-plans/${id}`).then((res) => res.data),
  create: (payload) =>
    axiosClient.post("/admin/membership-plans", payload).then((res) => res.data),
  update: (id, payload) =>
    axiosClient
      .put(`/admin/membership-plans/${id}`, payload)
      .then((res) => res.data),
  // Bật/tắt bán mà không phải gửi lại cả gói.
  setStatus: (id, isActive) =>
    axiosClient
      .put(`/admin/membership-plans/${id}/status`, { isActive })
      .then((res) => res.data),
};
