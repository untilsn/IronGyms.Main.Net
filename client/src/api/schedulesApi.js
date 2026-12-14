import axiosClient from "./axiosClient";

export const schedulesApi = {
  // Lịch PT của tôi. params tuỳ chọn: { from, to, status } (from/to: "yyyy-MM-dd", giờ VN).
  getMine: (params) =>
    axiosClient.get("/schedules/me", { params }).then((res) => res.data),

  // Còn X/Y buổi theo từng gói PT đang hiệu lực.
  getMyQuota: () =>
    axiosClient.get("/schedules/me/quota").then((res) => res.data),

  // payload: { trainerId, starts: [ISO UTC...], notes }.
  // Trả ApiResult { message, data: { created, failed } } - đặt được một phần vẫn là 200.
  book: (payload) =>
    axiosClient.post("/schedules", payload).then((res) => res.data),

  // payload: { reason }. Trả ApiResult { message, data: { refunded, schedule } }.
  cancel: (id, payload) =>
    axiosClient.post(`/schedules/${id}/cancel`, payload ?? {}).then((res) => res.data),

  // ---- Dành cho Trainer ----

  // Lịch dạy của tôi. BẮT BUỘC { from, to } dạng "yyyy-MM-dd" (giờ VN, inclusive, tối đa 31 ngày).
  getTrainerSchedules: (params) =>
    axiosClient.get("/trainers/me/schedules", { params }).then((res) => res.data),

  // Chỉ khi buổi đang Booked và đã tới giờ bắt đầu.
  complete: (id) =>
    axiosClient.post(`/schedules/${id}/complete`).then((res) => res.data),

  // Chỉ sau giờ bắt đầu 15 phút. Hội viên mất buổi.
  noShow: (id) =>
    axiosClient.post(`/schedules/${id}/no-show`).then((res) => res.data),
};
