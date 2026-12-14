import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate } from "@/utils/formatDateTime";
import { getOrderStatus } from "@/utils/orderStatus";
import { getSaleStatus } from "@/utils/saleStatus";
import { formatTime } from "@/utils/formatTime";

// Server luôn sắp mới nhất trước nên không cột nào sort được.
export const productSalesColumns = [
  {
    accessorKey: "at",
    header: "Thời gian",
    enableSorting: false,
    cell: ({ getValue }) => (
      <div className="whitespace-nowrap">
        <p className="font-medium tabular-nums">{formatTime(getValue())}</p>
        <p className="text-xs text-base-content/45">{formatDate(getValue())}</p>
      </div>
    ),
  },
  {
    accessorKey: "orderCode",
    header: "Đơn hàng",
    enableSorting: false,
    cell: ({ row }) => {
      const l = row.original;
      return (
        <div>
          {/* Trang đơn hàng lọc được theo mã đơn qua ô tìm kiếm. */}
          <Link
            to={`/admin/orders?search=${encodeURIComponent(l.orderCode)}`}
            className="font-medium transition-colors hover:text-primary"
          >
            {l.orderCode}
          </Link>
          <p className="mt-0.5 text-xs text-base-content/45">
            {getOrderStatus(l.orderStatus).label}
          </p>
        </div>
      );
    },
  },
  {
    accessorKey: "memberName",
    header: "Hội viên",
    enableSorting: false,
  },
  {
    accessorKey: "quantity",
    header: "SL",
    enableSorting: false,
    cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
  },
  {
    accessorKey: "unitPrice",
    header: "Giá lúc bán",
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className="tabular-nums">{formatCurrency(getValue())}</span>
    ),
  },
  {
    accessorKey: "amount",
    header: "Thành tiền",
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums">
        {formatCurrency(getValue())}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ getValue }) => <Pill cfg={getSaleStatus(getValue())} />,
  },
];
