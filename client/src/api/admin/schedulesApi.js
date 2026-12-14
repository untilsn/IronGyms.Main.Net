import axiosClient from "../axiosClient";

// API Lịch PT cho Admin + Staff.
// - list / summary / filterOptions: AdminScheduleManagementController (api/admin/schedules/...).
// - cancel / complete / noShow: dùng chung endpoint với Member và Trainer (api/schedules/{id}/...),
//   backend phân quyền theo role nên Admin/Staff huỷ hộ và đánh dấu kết quả được mọi buổi.
export const adminSchedulesApi = {
  // params: search, memberId, trainerId, status (upcoming|awaiting|completed|noshow|cancelled),
  // from, to (YYYY-MM-DD, giờ VN, bỏ trống = tất cả), sort (startTime|memberName|trainerName|createdAt),
  // dir (asc|desc), page, pageSize. Trả { items, totalCount, page, pageSize }.
  list: (params) =>
    axiosClient.get("/admin/schedules/list", { params }).then((res) => res.data),

  // Trả { upcoming, awaitingConfirm, completed, noShow, cancelled, lateCancelled, today }.
  summary: () =>
    axiosClient.get("/admin/schedules/summary").then((res) => res.data),

  // Trả { trainers: [{ id, name, isActive }] } cho ô lọc PT.
  filterOptions: () =>
    axiosClient.get("/admin/schedules/filter-options").then((res) => res.data),

  // payload: { reason?, refund? } - refund: true = hoàn buổi, false = tính mất buổi, bỏ trống = theo quy tắc 12 giờ.
  // Trả ApiResult { message, data: { refunded, schedule } }.
  cancel: (id, payload) =>
    axiosClient.post(`/schedules/${id}/cancel`, payload ?? {}).then((res) => res.data),

  // Chỉ khi buổi đang Booked và đã tới giờ bắt đầu. Trả ApiResult { message, data: schedule }.
  complete: (id) =>
    axiosClient.post(`/schedules/${id}/complete`).then((res) => res.data),

  // Chỉ khi buổi đang Booked và đã quá giờ bắt đầu 15 phút. Hội viên mất buổi.
  noShow: (id) =>
    axiosClient.post(`/schedules/${id}/no-show`).then((res) => res.data),
};
