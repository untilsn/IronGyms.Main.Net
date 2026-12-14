import { ChevronLeft, Trash2 } from "lucide-react";
import { useCart, useClearCart } from "@/hooks/useCart";
import CartItemRow from "./components/CartItemRow";
import CartSummary from "./components/CartSummary";
import EmptyCart from "./components/EmptyCart";
import Button from "@/components/ui/Button";

export default function CartPage() {
  const { data: cart, isLoading, isError } = useCart();
  const clearCart = useClearCart();

  const items = cart?.items ?? [];
  const hasOutOfSyncItem = items.some((i) => i.quantity > i.availableStock);

  return (
    <div className="wrapper py-16 md:py-24">
      <h1 className="mb-10 font-display text-4xl font-black tracking-tight uppercase md:text-5xl">
        Giỏ hàng
      </h1>

      {isLoading && (
        <p className="py-16 text-center text-base-content/50">
          Đang tải giỏ hàng...
        </p>
      )}

      {isError && (
        <p className="py-16 text-center text-error">
          Không tải được giỏ hàng, thử lại sau.
        </p>
      )}

      {!isLoading && !isError && items.length === 0 && <EmptyCart />}

      {!isLoading && !isError && items.length > 0 && (
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="overflow-x-auto rounded-box border border-base-content/10 bg-base-200 px-6">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-base-content/10">
                    <th className="py-4 pr-4 text-xs font-bold tracking-widest text-base-content/40 uppercase">
                      Sản phẩm
                    </th>
                    <th className="py-4 pr-4 text-xs font-bold tracking-widest text-base-content/40 uppercase">
                      Đơn giá
                    </th>
                    <th className="py-4 pr-4 text-xs font-bold tracking-widest text-base-content/40 uppercase">
                      Số lượng
                    </th>
                    <th className="py-4 pr-4 text-xs font-bold tracking-widest text-base-content/40 uppercase">
                      Tạm tính
                    </th>
                    <th className="py-4" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <CartItemRow key={item.productId} item={item} />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Button
                to="/shop"
                variant="outline"
                size="sm"
                leftIcon={<ChevronLeft size={16} />}
              >
                Tiếp tục mua sắm
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 size={15} />}
                onClick={() => clearCart.mutate()}
                loading={clearCart.isPending}
                disabled={clearCart.isPending}
                className="text-error hover:bg-error/10"
              >
                Xoá toàn bộ giỏ hàng
              </Button>
            </div>
          </div>

          <CartSummary
            totalItems={cart.totalItems}
            totalPrice={cart.totalPrice}
            disabled={hasOutOfSyncItem}
          />
        </div>
      )}
    </div>
  );
}
