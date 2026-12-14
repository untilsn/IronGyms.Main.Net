import { Package } from "lucide-react";

import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";

export default function OrderItemList({ items }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const imageUrl = getImageUrl(item.productImageUrl);

        return (
          <li key={item.productId} className="flex items-center gap-4">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={item.productName}
                className="size-20 shrink-0 rounded-field bg-base-300 object-cover"
              />
            ) : (
              <div className="flex size-20 shrink-0 items-center justify-center rounded-field bg-base-300 text-base-content/30">
                <Package size={28} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {item.productName}
              </p>
              <p className="mt-1 text-xs text-base-content/60">
                Số lượng: {item.quantity}
                {item.quantity > 1 && ` · ${formatCurrency(item.unitPrice)}/sp`}
              </p>
              <p className="mt-1 text-sm font-bold">
                {formatCurrency(item.subtotal)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
