import { Loader2, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "@/components/ui/Button";
import { useCapturePayPalPayment } from "@/hooks/usePayments";
import { clearPendingPayPal, readPendingPayPal } from "@/utils/pendingPayPal";

function Shell({ children }) {
  return (
    <div className="wrapper flex flex-col items-center py-24 text-center">
      {children}
    </div>
  );
}

// PayPal redirect về đây sau khi khách duyệt thanh toán (ReturnUrl = /payment/success).
// Trang tự gọi backend xác nhận (capture) rồi chuyển sang trang thành công.
export default function PayPalReturnPage() {
  const navigate = useNavigate();
  // Đọc 1 lần lúc mở trang, không đọc lại mỗi lần render.
  const [pending] = useState(readPendingPayPal);
  const { mutate, isError } = useCapturePayPalPayment();
  const started = useRef(false);

  const confirm = useCallback(() => {
    mutate(pending.paymentId, {
      onSuccess: () => {
        clearPendingPayPal();
        const { planName, price, durationLabel } = pending;
        navigate("/checkout/membership-success", {
          replace: true,
          state: { planName, price, durationLabel, method: "PayPal" },
        });
      },
    });
  }, [mutate, navigate, pending]);

  useEffect(() => {
    // StrictMode chạy effect 2 lần ở môi trường dev - ref chặn xác nhận trùng.
    if (!pending || started.current) return;
    started.current = true;
    confirm();
  }, [pending, confirm]);

  if (!pending) {
    return (
      <Shell>
        <XCircle size={56} className="mb-6 text-error" />
        <h1 className="mb-2 font-display text-2xl font-black tracking-tight uppercase">
          Không tìm thấy giao dịch
        </h1>
        <p className="mb-8 max-w-md text-sm text-base-content/60">
          Không có thanh toán PayPal nào đang chờ xác nhận. Nếu bạn đã thanh
          toán, hãy kiểm tra trạng thái trong mục Gói tập.
        </p>
        <Button to="/dashboard/membership" fullWidth={false} className="rounded-lg px-8">
          Xem gói tập của tôi
        </Button>
      </Shell>
    );
  }

  if (isError) {
    return (
      <Shell>
        <XCircle size={56} className="mb-6 text-error" />
        <h1 className="mb-2 font-display text-2xl font-black tracking-tight uppercase">
          Chưa xác nhận được thanh toán
        </h1>
        <p className="mb-8 max-w-md text-sm text-base-content/60">
          Hệ thống chưa xác nhận được giao dịch PayPal của bạn. Bạn có thể thử
          lại, hoặc kiểm tra trạng thái trong mục Gói tập trước khi thanh toán
          lần nữa.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button fullWidth={false} onClick={confirm} className="rounded-lg px-8">
            Thử lại
          </Button>
          <Button
            to="/dashboard/membership"
            variant="outline"
            fullWidth={false}
            className="rounded-lg px-8"
          >
            Xem gói tập
          </Button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Loader2 size={48} className="mb-6 animate-spin text-primary" />
      <h1 className="mb-2 font-display text-2xl font-black tracking-tight uppercase">
        Đang xác nhận thanh toán
      </h1>
      <p className="max-w-md text-sm text-base-content/60">
        Vui lòng không đóng trang trong giây lát...
      </p>
    </Shell>
  );
}
