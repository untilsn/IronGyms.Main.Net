import { Eye, Pencil, Power, PowerOff } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { durationLabel } from "@/utils/planPricing";
import { getPlanStatus } from "@/utils/planStatus";

import PlanBadges from "./PlanBadges";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

// accessorKey của cột sắp xếp được phải nằm trong SORTABLE_KEYS của trang danh sách.
export const planColumns = [
  {
    accessorKey: "name",
    header: "Tên gói",
    cell: ({ row, table }) => {
      const plan = row.original;
      return (
        <div className="min-w-0">
          <Link
            to={`/admin/membership-plans/${plan.id}`}
            state={table.options.meta.linkState}
            className="font-medium transition-colors hover:text-primary"
          >
            {plan.name}
          </Link>
          <div className="mt-1 empty:hidden">
            <PlanBadges plan={plan} />
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "price",
    header: "Giá",
    cell: ({ getValue }) => (
      <span className="font-semibold">{formatCurrency(getValue())}</span>
    ),
  },
  {
    accessorKey: "durationDays",
    header: "Thời hạn",
    cell: ({ getValue }) => (
      <span>
        {getValue()} ngày
        <span className="ml-1.5 text-xs text-base-content/40">
          ({durationLabel(getValue())})
        </span>
      </span>
    ),
  },
  {
    accessorKey: "ptSessionCount",
    header: "Buổi PT",
    cell: ({ getValue }) => (getValue() > 0 ? `${getValue()} buổi` : "—"),
  },
  {
    accessorKey: "activeMemberCount",
    header: "Đang dùng",
    cell: ({ getValue }) => `${getValue()} hội viên`,
  },
  {
    id: "status",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getPlanStatus(row.original.isActive)} />,
  },
  {
    id: "actions",
    header: "Thao tác",
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onEdit, onToggleStatus } = table.options.meta;
      const plan = row.original;
      const label = plan.isActive ? "Ngừng bán" : "Mở bán lại";
      return (
        <div className="flex items-center gap-1">
          <button type="button" title="Xem chi tiết" aria-label="Xem chi tiết" className={actionBtn} onClick={() => onView(plan)}>
            <Eye size={16} />
          </button>
          <button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa" className={actionBtn} onClick={() => onEdit(plan)}>
            <Pencil size={16} />
          </button>
          <button type="button" title={label} aria-label={label} className={actionBtn} onClick={() => onToggleStatus(plan)}>
            {plan.isActive ? <PowerOff size={16} /> : <Power size={16} />}
          </button>
        </div>
      );
    },
  },
];
