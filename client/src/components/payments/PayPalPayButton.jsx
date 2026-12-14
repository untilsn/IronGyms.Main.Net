import { useEffect, useRef } from "react";
import { usePayPalOneTimePaymentSession } from "@paypal/react-paypal-js/sdk-v6";

// Nút thanh toán PayPal dạng POPUP. Phải nằm trong <PayPalSdkProvider>.
//
// Luồng: bấm nút -> validate() (đồng bộ) -> mở popup NGAY trong lúc bấm, đồng thời gọi createOrder() để lấy
// mã đơn PayPal (SDK nhận Promise nên popup không bị trình duyệt chặn) -> khách đăng nhập/duyệt trong popup
// -> onApprove(paypalOrderId) để phía mình capture. Đóng popup thì gọi onCancel, lỗi thì gọi onError.
//
// validate() trả false để chặn việc mở popup (vd form chưa hợp lệ). Phải chạy đồng bộ, không được async,
// nếu không popup sẽ bị trình duyệt coi là không do người dùng bấm và chặn.
export default function PayPalPayButton({
  validate,
  createOrder,
  onApprove,
  onCancel,
  onError,
  disabled = false,
}) {
  // Giữ props mới nhất trong ref để các callback bên dưới luôn thấy state/closure mới nhất
  // (vd onApprove cần đơn vừa được tạo ở createOrder).
  const latest = useRef({});
  useEffect(() => {
    latest.current = { validate, createOrder, onApprove, onCancel, onError };
  });

  // Một lần bấm chỉ báo lỗi MỘT lần: cùng một lỗi có thể đi qua nhiều đường (createOrder, onApprove,
  // onError của SDK, promise của start) nên khóa lại để khách không thấy 2-3 thông báo giống nhau.
  const reported = useRef(false);
  const report = (err) => {
    if (reported.current) return;
    reported.current = true;
    latest.current.onError?.(err);
  };

  const { isPending, error, handleClick, handleCancel } =
    usePayPalOneTimePaymentSession({
      presentationMode: "popup",
      createOrder: async () => {
        try {
          return { orderId: await latest.current.createOrder() };
        } catch (err) {
          report(err);
          throw err; // để SDK đóng popup
        }
      },
      onApprove: async (data) => {
        try {
          await latest.current.onApprove?.(data.orderId);
        } catch (err) {
          report(err);
        }
      },
      onCancel: () => latest.current.onCancel?.(),
      onError: report,
    });

  if (isPending) {
    return <div className="h-11 animate-pulse rounded-lg bg-base-300" />;
  }

  if (error) {
    return (
      <p className="rounded-field bg-error/10 px-4 py-3 text-sm text-error">
        Không khởi tạo được PayPal: {error.message}
      </p>
    );
  }

  return (
    <div className="w-full">
      <paypal-button
        type="pay"
        disabled={disabled ? true : undefined}
        onClick={() => {
          if (latest.current.validate?.() === false) return;
          reported.current = false;
          handleClick().catch(report);
        }}
        onCancel={handleCancel}
      />
    </div>
  );
}
