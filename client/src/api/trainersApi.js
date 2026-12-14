import axiosClient from "./axiosClient";

export const trainersApi = {
  // Danh sách PT đang hoạt động (thông tin công khai: id, fullName, avatarUrl, specialization, bio).
  getAll: () => axiosClient.get("/trainers").then((res) => res.data),

  // Slot theo ngày giờ VN. from/to dạng "yyyy-MM-dd", inclusive, tối đa 14 ngày.
  getSlots: (trainerId, { from, to }) =>
    axiosClient
      .get(`/trainers/${trainerId}/slots`, { params: { from, to } })
      .then((res) => res.data),

  // ---- Dành cho Trainer đang đăng nhập (backend lấy id từ JWT) ----

  // [{ dayOfWeek: "Monday", startTime: "06:00", endTime: "10:00" }]
  getMyAvailability: () =>
    axiosClient.get("/trainers/me/availability").then((res) => res.data),

  // Ghi đè CẢ TUẦN. items là mảng như trên (mảng rỗng = xoá hết). Trả ApiResult { message, data }.
  replaceMyAvailability: (items) =>
    axiosClient
      .put("/trainers/me/availability", { items })
      .then((res) => res.data),
};
