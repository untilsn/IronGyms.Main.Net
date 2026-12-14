import axiosClient from "./axiosClient";

// Check-in phía hội viên. Khác api/admin/checkInsApi.js (quầy lễ tân quét và xem lịch sử).
export const checkInApi = {
  // Tạo mã QR mới và VÔ HIỆU mã cũ. Trả { token, expiresAt, expiresInSeconds }.
  issueQr: () => axiosClient.post("/checkins/qr").then((res) => res.data),

  // Lịch sử check-in của tôi. params tuỳ chọn: { from, to, method, page, pageSize } (from/to: "yyyy-MM-dd", giờ VN).
  // Trả { items: [{ id, checkedInAt, planName, method }], totalCount, page, pageSize }.
  getMine: (params) =>
    axiosClient.get("/checkins/me", { params }).then((res) => res.data),

  // Trả { totalCount, thisMonthCount, thisMonthDays, lastCheckInAt }.
  getMySummary: () =>
    axiosClient.get("/checkins/me/summary").then((res) => res.data),
};
