import { paymentsApi } from "@/api/paymentsApi";
import PayPalPayButton from "@/components/payments/PayPalPayButton";
import PayPalSandboxHint from "@/components/payments/PayPalSandboxHint";
import PayPalSdkProvider from "@/components/payments/PayPalSdkProvider";
import {
  paypalErrorMessage,
  usePayPalOrderPayment,
} from "@/hooks/usePayPalOrderPayment";
import { notify } from "@/utils/toast";

// Đơn chọn PayPal nhưng chưa thanh toán (khách đã đóng popup/lỗi giữa chừng): cho thanh toán lại ngay tại đây.
// Mỗi lần bấm backend tạo phiên PayPal mới cho đúng khoản thanh toán của đơn này.
export default function PayPalPayNowCard({ order }) {
  const { capture, refresh } = usePayPalOrderPayment();

  return (
    <div className="space-y-4 rounded-box border border-primary/30 bg-primary/5 p-5">
      <div>
        <h2 className="mb-1 font-display text-sm font-bold tracking-widest text-primary uppercase">
          Chờ thanh toán PayPal
        </h2>
        <p className="text-sm text-base-content/70">
          Đơn hàng đang được giữ cho bạn. Hoàn tất thanh toán để gym xác nhận
          đơn.
        </p>
      </div>

      <PayPalSandboxHint amountVnd={order.totalAmount} />

      <PayPalSdkProvider>
        <PayPalPayButton
          createOrder={async () =>
            (await paymentsApi.createPayPalOrder(order.paymentId)).paypalOrderId
          }
          onApprove={async () => {
            await capture(order.paymentId);
            notify.success("Thanh toán PayPal thành công");
          }}
          onCancel={() => notify.info("Bạn đã huỷ thanh toán PayPal")}
          onError={(err) => {
            refresh();
            notify.error(
              paypalErrorMessage(err, "Thanh toán PayPal chưa hoàn tất"),
            );
          }}
        />
      </PayPalSdkProvider>
    </div>
  );
}
