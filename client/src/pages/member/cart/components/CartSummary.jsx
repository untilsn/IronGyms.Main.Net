import { Link } from "react-router-dom";
import { formatCurrency } from "@/utils/formatCurrency";
import Button from "@/components/ui/Button";

export default function CartSummary({ totalItems, totalPrice, disabled }) {
  return (
    <div className="h-fit rounded-box border border-base-content/10 bg-base-200 p-6">
      <h3 className="mb-4 font-display text-sm font-bold tracking-widest text-primary uppercase">
        Tóm tắt đơn hàng
      </h3>

      <div className="space-y-2 border-b border-base-content/10 pb-4 text-sm">
        <div className="flex justify-between text-base-content/60">
          <span>Số lượng sản phẩm</span>
          <span>{totalItems}</span>
        </div>
      </div>

      <div className="flex items-center justify-between py-4">
        <span className="font-display text-sm font-bold uppercase">
          Tổng cộng
        </span>
        <span className="font-display text-2xl font-black text-primary">
          {formatCurrency(totalPrice)}
        </span>
      </div>

      <Button
        as={Link}
        to="/checkout"
        fullWidth
        disabled={disabled}
        className="rounded-lg"
      >
        Tiến hành thanh toán
      </Button>
    </div>
  );
}
