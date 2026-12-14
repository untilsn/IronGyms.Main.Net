import { XCircle } from "lucide-react";
import { useEffect } from "react";

import Button from "@/components/ui/Button";
import { clearPendingPayPal } from "@/utils/pendingPayPal";

// PayPal redirect về đây khi khách bấm huỷ (CancelUrl = /payment/cancel).
export default function PayPalCancelPage() {
  useEffect(() => {
    clearPendingPayPal();
  }, []);

  return (
    <div className="wrapper flex flex-col items-center py-24 text-center">
      <XCircle size={56} className="mb-6 text-warning" />
      <h1 className="mb-2 font-display text-3xl font-black tracking-tight uppercase">
        Đã huỷ thanh toán
      </h1>
      <p className="mb-8 max-w-md text-sm text-base-content/60">
        Bạn chưa thanh toán qua PayPal nên gói tập chưa được kích hoạt. Bạn có
        thể xem lại trạng thái ở mục Gói tập hoặc chọn gói khác.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/dashboard/membership" fullWidth={false} className="rounded-lg px-8">
          Xem gói tập của tôi
        </Button>
        <Button
          to="/pricing"
          variant="outline"
          fullWidth={false}
          className="rounded-lg px-8"
        >
          Xem bảng giá
        </Button>
      </div>
    </div>
  );
}
