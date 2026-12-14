import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { ORDER_STATUS } from "@/utils/orderStatus";
import { ShoppingBag } from "lucide-react";
import DashboardCard, { CardEmpty } from "../../../../components/account/DashboardCard";

// Chưa truyền viewAllTo vì trang "Đơn hàng" chưa làm. Khi làm xong, thêm viewAllTo="/dashboard/orders".
export default function RecentOrdersCard({ orders, className }) {
  return (
    <DashboardCard
      title="Đơn hàng gần đây"
      icon={ShoppingBag}
      className={className}
    >
      {orders.length === 0 ? (
        <CardEmpty
          icon={ShoppingBag}
          text="Bạn chưa đặt đơn hàng nào."
          action={
            <Button
              to="/shop"
              size="sm"
              variant="outline"
              fullWidth={false}
              className="rounded-lg"
            >
              Đến cửa hàng
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-base-content/10">
          {orders.map((o) => {
            const status = ORDER_STATUS[o.status] ?? ORDER_STATUS.Pending;
            return (
              <li
                key={o.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{o.orderCode}</p>
                  <p className="text-xs text-base-content/50">
                    {formatDateTime(o.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-primary">
                    {formatCurrency(o.totalAmount)}
                  </p>
                  <span
                    className={cn(
                      "mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
