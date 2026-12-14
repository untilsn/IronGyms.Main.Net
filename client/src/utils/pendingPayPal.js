// Lưu tạm thông tin giao dịch PayPal đang chờ duyệt. PayPal chỉ redirect về kèm ?token=...,
// còn bước xác nhận (capture) cần paymentId của hệ thống và trang kết quả cần thông tin gói.
const KEY = "irongyms:pendingPayPal";

export function savePendingPayPal(data) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* trình duyệt chặn storage: bỏ qua, trang quay lại sẽ báo không tìm thấy giao dịch */
  }
}

export function readPendingPayPal() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

export function clearPendingPayPal() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* bỏ qua */
  }
}
