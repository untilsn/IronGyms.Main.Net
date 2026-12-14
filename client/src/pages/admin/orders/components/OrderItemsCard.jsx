import { Package, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";

// Sản phẩm trong đơn: tên + giá là snapshot lúc đặt nên đổi giá sau này không làm đơn cũ đổi theo.
export default function OrderItemsCard({ items, totalAmount }) {
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AdminCard
      title="Sản phẩm trong đơn"
      icon={ShoppingBag}
      action={<span className="text-sm text-base-content/50">{count} sản phẩm</span>}
    >
      <ul className="divide-y divide-base-content/10">
        {items.map((item) => (
          <li key={`${item.productId}-${item.unitPrice}`} className="flex items-center gap-4 py-4 first:pt-0">
            <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-field bg-base-300 text-base-content/30">
              {item.productImageUrl ? (
                <img
                  src={getImageUrl(item.productImageUrl)}
                  alt={item.productName}
                  loading="lazy"
                  className="size-full object-cover"
                />
              ) : (
                <Package size={22} />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                to={`/admin/products/${item.productId}`}
                className="line-clamp-2 font-medium transition-colors hover:text-primary"
              >
                {item.productName}
              </Link>
              <p className="mt-1 text-sm text-base-content/55">
                {formatCurrency(item.unitPrice)} × {item.quantity}
              </p>
            </div>
            <p className="shrink-0 font-semibold">{formatCurrency(item.subtotal)}</p>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-between border-t border-base-content/10 pt-4">
        <span className="text-sm text-base-content/70">Tổng thanh toán</span>
        <span className="font-display text-2xl font-black text-primary">
          {formatCurrency(totalAmount)}
        </span>
      </div>
    </AdminCard>
  );
}
