import { useState } from "react";
import { Link } from "react-router-dom";
import { X, Loader2 } from "lucide-react";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";
import { useUpdateCartItemQuantity, useRemoveCartItem } from "@/hooks/useCart";

export default function CartItemRow({ item }) {
  const [qty, setQty] = useState(item.quantity);
  const updateQuantity = useUpdateCartItemQuantity();
  const removeItem = useRemoveCartItem();

  const lowStock = item.availableStock > 0 && item.availableStock <= 5;
  const outOfSync = item.quantity > item.availableStock;

  const commitQuantity = (next) => {
    const clamped = Math.max(1, Math.min(next, item.availableStock || next));
    setQty(clamped);
    if (clamped !== item.quantity) {
      updateQuantity.mutate({ productId: item.productId, quantity: clamped });
    }
  };

  return (
    <tr className="border-b border-base-content/10 last:border-b-0">
      <td className="py-4 pr-4">
        <Link
          to={`/shop/${item.productId}`}
          className="flex items-center gap-4"
        >
          <img
            src={getImageUrl(item.productImageUrl)}
            alt={item.productName}
            className="size-16 shrink-0 rounded-field bg-base-300 object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold tracking-wide uppercase hover:text-primary">
              {item.productName}
            </p>
            {outOfSync && (
              <p className="mt-1 text-xs text-error">
                Chỉ còn {item.availableStock} sản phẩm trong kho
              </p>
            )}
            {!outOfSync && lowStock && (
              <p className="mt-1 text-xs text-warning">
                Sắp hết hàng — còn {item.availableStock}
              </p>
            )}
          </div>
        </Link>
      </td>

      <td className="py-4 pr-4 text-sm text-base-content/70">
        {formatCurrency(item.price)}
      </td>

      <td className="py-4 pr-4">
        <div className="inline-flex items-center rounded-lg border border-base-content/15">
          <button
            type="button"
            onClick={() => commitQuantity(qty - 1)}
            disabled={qty <= 1 || updateQuantity.isPending}
            className="flex size-8 items-center justify-center text-base-content/60 transition-colors hover:bg-base-300 disabled:opacity-30"
          >
            −
          </button>
          <span className="flex w-8 items-center justify-center text-sm">
            {updateQuantity.isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              qty
            )}
          </span>
          <button
            type="button"
            onClick={() => commitQuantity(qty + 1)}
            disabled={qty >= item.availableStock || updateQuantity.isPending}
            className="flex size-8 items-center justify-center text-base-content/60 transition-colors hover:bg-base-300 disabled:opacity-30"
          >
            +
          </button>
        </div>
      </td>

      <td className="py-4 pr-4 font-display font-bold text-primary">
        {formatCurrency(item.subtotal)}
      </td>

      <td className="py-4 text-right">
        <button
          type="button"
          onClick={() => removeItem.mutate(item.productId)}
          disabled={removeItem.isPending}
          aria-label={`Xoá ${item.productName} khỏi giỏ hàng`}
          className="rounded-full p-2 text-base-content/40 transition-colors hover:bg-error/10 hover:text-error disabled:opacity-40"
        >
          <X size={16} />
        </button>
      </td>
    </tr>
  );
}
