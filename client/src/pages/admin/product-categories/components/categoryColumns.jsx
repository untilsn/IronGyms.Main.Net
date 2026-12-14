import { Eye, Pencil, Power, PowerOff } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getProductStatus } from "@/utils/productStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

// accessorKey của cột sắp xếp được phải nằm trong SORTABLE_KEYS của trang danh sách.
export const categoryColumns = [
  {
    accessorKey: "name",
    header: "Tên danh mục",
    cell: ({ row, table }) => (
      <Link
        to={`/admin/product-categories/${row.original.id}`}
        state={table.options.meta.linkState}
        className="font-medium transition-colors hover:text-primary"
      >
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: "productCount",
    header: "Sản phẩm đang bán",
    cell: ({ getValue }) => `${getValue()} sản phẩm`,
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
    cell: ({ getValue }) => formatDate(getValue()),
  },
  {
    id: "status",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getProductStatus(row.original.isActive)} />,
  },
  {
    id: "actions",
    header: "Thao tác",
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onEdit, onToggleStatus } = table.options.meta;
      const category = row.original;
      const label = category.isActive ? "Ẩn danh mục" : "Mở lại danh mục";
      return (
        <div className="flex items-center gap-1">
          <button type="button" title="Xem chi tiết" aria-label="Xem chi tiết" className={actionBtn} onClick={() => onView(category)}>
            <Eye size={16} />
          </button>
          <button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa" className={actionBtn} onClick={() => onEdit(category)}>
            <Pencil size={16} />
          </button>
          <button type="button" title={label} aria-label={label} className={actionBtn} onClick={() => onToggleStatus(category)}>
            {category.isActive ? <PowerOff size={16} /> : <Power size={16} />}
          </button>
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const categoryExportColumns = [
  { header: "Tên danh mục", value: (c) => c.name },
  { header: "Sản phẩm đang bán", value: (c) => c.productCount },
  { header: "Trạng thái", value: (c) => getProductStatus(c.isActive).label },
  { header: "Ngày tạo", value: (c) => formatDate(c.createdAt) },
];
