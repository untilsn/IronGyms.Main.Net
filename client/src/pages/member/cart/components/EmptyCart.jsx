import { ShoppingBag } from "lucide-react";
import Button from "@/components/ui/Button";

export default function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-base-200">
        <ShoppingBag size={32} className="text-base-content/30" />
      </div>
      <h2 className="mb-2 font-display text-2xl font-black tracking-tight uppercase">
        Giỏ hàng trống
      </h2>
      <p className="mb-8 max-w-sm text-sm text-base-content/50">
        Bạn chưa thêm sản phẩm nào vào giỏ hàng. Khám phá cửa hàng để tìm đồ tập
        phù hợp với bạn.
      </p>
      <Button to="/shop" fullWidth={false} className="rounded-lg px-8">
        Tiếp tục mua sắm
      </Button>
    </div>
  );
}
