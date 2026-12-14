import { Navigate, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/utils/formatCurrency";

export default function MembershipSuccessPage() {
  const { state } = useLocation();

  // Vào thẳng trang này mà không qua thanh toán thì không có dữ liệu để hiển thị.
  if (!state?.planName) return <Navigate to="/dashboard/membership" replace />;

  const { planName, price, durationLabel, method } = state;
  const isCod = method === "Cod";

  return (
    <div className="wrapper flex flex-col items-center py-24 text-center">
      <CheckCircle2 size={56} className="mb-6 text-success" />
      <h1 className="mb-2 font-display text-3xl font-black tracking-tight uppercase">
        Đăng ký thành công
      </h1>
      <p className="mb-8 max-w-md text-sm text-base-content/60">
        {isCod
          ? `Vui lòng đến quầy lễ tân thanh toán ${formatCurrency(price)}. Gói của bạn sẽ được kích hoạt ngay sau khi nhân viên xác nhận.`
          : "Thanh toán PayPal thành công. Gói của bạn đã được kích hoạt."}
      </p>

      <div className="mb-8 w-full max-w-sm space-y-2 rounded-box border border-base-content/10 bg-base-200 p-6 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-base-content/50">Gói tập</span>
          <span className="text-right font-semibold">{planName}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-base-content/50">Thời hạn</span>
          <span className="font-semibold">{durationLabel}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-base-content/50">Số tiền</span>
          <span className="font-semibold text-primary">
            {formatCurrency(price)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button
          to="/dashboard/membership"
          fullWidth={false}
          className="rounded-lg px-8"
        >
          Xem gói tập của tôi
        </Button>
        <Button
          to="/"
          variant="outline"
          fullWidth={false}
          className="rounded-lg px-8"
        >
          Về trang chủ
        </Button>
      </div>
    </div>
  );
}
