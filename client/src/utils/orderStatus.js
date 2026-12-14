// Trạng thái đơn hàng (Order.Status).
export const ORDER_STATUS = {
  Pending: { label: "Chờ xác nhận", className: "bg-warning/15 text-warning" },
  Confirmed: { label: "Đã xác nhận", className: "bg-info/15 text-info" },
  Ready: { label: "Sẵn sàng", className: "bg-primary/15 text-primary" },
  Completed: { label: "Hoàn tất", className: "bg-success/15 text-success" },
  Cancelled: { label: "Đã huỷ", className: "bg-error/15 text-error" },
};

// Trạng thái thanh toán (Payment.Status).
export const PAYMENT_STATUS = {
  Pending: { label: "Chờ thanh toán", className: "bg-warning/15 text-warning" },
  Success: { label: "Đã thanh toán", className: "bg-success/15 text-success" },
  Failed: { label: "Thất bại", className: "bg-error/15 text-error" },
};

// Phương thức thanh toán (Payment.Method), dùng chung cho danh sách và chi tiết.
export const PAYMENT_METHOD_LABEL = {
  Cod: "Thanh toán khi nhận hàng",
  PayPal: "PayPal",
};

// Fallback khi backend trả giá trị enum chưa khai báo ở trên.
export const getOrderStatus = (status) =>
  ORDER_STATUS[status] ?? {
    label: status ?? "—",
    className: "bg-base-300 text-base-content/70",
  };

export const getPaymentStatus = (status) =>
  PAYMENT_STATUS[status] ?? {
    label: status ?? "—",
    className: "bg-base-300 text-base-content/70",
  };

// Hình thức nhận hàng (Order.FulfillmentMethod).
export const FULFILLMENT_LABEL = {
  Pickup: "Nhận tại quầy",
  Delivery: "Giao tận nơi",
};

// Trạng thái thanh toán hiển thị cho đơn: đơn đã huỷ thì không còn "chờ thanh toán".
export function getOrderPayment(order) {
  if (order.status === "Cancelled")
    return { label: "Đã huỷ", className: "bg-error/15 text-error" };
  return getPaymentStatus(order.paymentStatus);
}

// Đơn còn đang xử lý (chưa huỷ, chưa hoàn tất).
export const isOrderActive = (order) =>
  order.status !== "Cancelled" && order.status !== "Completed";

// Còn khoản COD chờ thu: nhân viên bấm "Xác nhận đã thu tiền" khi nhận tiền mặt.
export const canConfirmCod = (order) =>
  order.paymentMethod === "Cod" &&
  order.paymentStatus === "Pending" &&
  isOrderActive(order);

// Bước tiếp theo của đơn (nút chính). Hoàn tất đơn chưa thu tiền phải đi qua xác nhận COD
// vì backend không cho hoàn tất đơn khi thanh toán chưa Success.
export function getNextAction(order) {
  switch (order.status) {
    case "Pending":
      // Đơn PayPal chưa thanh toán: chờ khách trả tiền (khi trả xong đơn tự "Đã xác nhận"), backend không cho xác nhận.
      if (order.paymentMethod === "PayPal" && order.paymentStatus === "Pending")
        return null;
      return { kind: "status", status: "Confirmed", label: "Xác nhận đơn" };
    case "Confirmed":
      return { kind: "status", status: "Ready", label: "Sẵn sàng" };
    case "Ready":
      return canConfirmCod(order)
        ? { kind: "cod", label: "Đã thu tiền & hoàn tất" }
        : { kind: "status", status: "Completed", label: "Hoàn tất đơn" };
    default:
      return null;
  }
}
