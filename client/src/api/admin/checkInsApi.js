import axiosClient from "../axiosClient";

// API check-in cho quầy lễ tân (Admin + Staff). Khớp AdminCheckInsController ở backend.
export const adminCheckInsApi = {
  // params: from, to (YYYY-MM-DD, giờ VN; bỏ trống cả hai = hôm nay), search, method (QrCode|Manual),
  // page, pageSize. Trả { items, totalCount, page, pageSize }.
  list: (params) =>
    axiosClient.get("/admin/checkins", { params }).then((res) => res.data),

  // Gợi ý hội viên cho ô nhập tay (tối thiểu 2 ký tự). Trả mảng { memberId, fullName, phase, planName, ... }.
  searchMembers: (search) =>
    axiosClient
      .get("/admin/checkins/members", { params: { search } })
      .then((res) => res.data),

  // Hai API dưới trả { message, data: CheckInResult } - xem data.outcome:
  // Admitted | AlreadyCheckedIn | Denied (kèm data.denyReason). Bị từ chối vì gói vẫn là HTTP 200.
  // QR sai/hết hạn -> 400, không tìm thấy hội viên -> 404.
  scan: (token) =>
    axiosClient.post("/admin/checkins/scan", { token }).then((res) => res.data),
  manual: (memberId) =>
    axiosClient
      .post("/admin/checkins/manual", { memberId })
      .then((res) => res.data),
};
