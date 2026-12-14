export const MEMBERSHIP_STATUS = {
  Active: { label: "Đang hoạt động", className: "bg-success/15 text-success" },
  PendingPayment: {
    label: "Chờ thanh toán",
    className: "bg-warning/15 text-warning",
  },
  Expired: { label: "Đã hết hạn", className: "bg-error/15 text-error" },
  Cancelled: { label: "Đã huỷ", className: "bg-base-300 text-base-content/60" },
};

export const PAYMENT_STATUS = {
  Pending: { label: "Chờ thanh toán", className: "bg-warning/15 text-warning" },
  Success: { label: "Thành công", className: "bg-success/15 text-success" },
  Failed: { label: "Thất bại", className: "bg-error/15 text-error" },
  Refunded: { label: "Đã hoàn tiền", className: "bg-info/15 text-info" },
};

export const PAYMENT_METHOD_LABEL = { Cod: "Tiền mặt (COD)", PayPal: "PayPal" };
