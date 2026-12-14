import { Eye, Package, Pencil, Power, PowerOff, Star } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";
import { formatDate } from "@/utils/formatDateTime";
import { getProductStatus, getStockStatus } from "@/utils/productStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

// Sắp xếp làm bằng ô chọn phía trên bảng (backend sắp theo mẫu có sẵn), nên mọi cột tắt sort.
export const productColumns = [
  {
    id: "product",
    header: "Sản phẩm",
    enableSorting: false,
    cell: ({ row, table }) => {
      const product = row.original;
      return (
        <div className="flex min-w-64 items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-field bg-base-300 text-base-content/30">
            {product.imageUrl ? (
              <img
                src={getImageUrl(product.imageUrl)}
                alt={product.name}
                loading="lazy"
                className="size-full object-cover"
              />
            ) : (
              <Package size={20} />
            )}
          </span>
          <div className="min-w-0">
            <Link
              to={`/admin/products/${product.id}`}
              state={table.options.meta.linkState}
              className="line-clamp-2 font-medium transition-colors hover:text-primary"
            >
              {product.name}
            </Link>
            <p className="mt-0.5 truncate text-xs text-base-content/50">
              {product.categoryName}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    id: "price",
    header: "Giá",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="font-semibold whitespace-nowrap">
        {formatCurrency(row.original.price)}
      </span>
    ),
  },
  {
    id: "stock",
    header: "Tồn kho",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="w-8 font-semibold tabular-nums">
          {row.original.stockQuantity}
        </span>
        <Pill cfg={getStockStatus(row.original.stockQuantity)} />
      </div>
    ),
  },
  {
    id: "rating",
    header: "Đánh giá",
    enableSorting: false,
    cell: ({ row }) => {
      const { averageRating, reviewCount } = row.original;
      if (reviewCount === 0)
        return <span className="text-base-content/40">Chưa có</span>;
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <Star size={14} className="fill-primary text-primary" />
          <span className="font-medium">{averageRating.toFixed(1)}</span>
          <span className="text-xs text-base-content/40">({reviewCount})</span>
        </span>
      );
    },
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
      const product = row.original;
      const label = product.isActive ? "Ẩn sản phẩm" : "Mở bán lại";
      return (
        <div className="flex items-center gap-1">
          <button type="button" title="Xem chi tiết" aria-label="Xem chi tiết" className={actionBtn} onClick={() => onView(product)}>
            <Eye size={16} />
          </button>
          <button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa" className={actionBtn} onClick={() => onEdit(product)}>
            <Pencil size={16} />
          </button>
          <button type="button" title={label} aria-label={label} className={actionBtn} onClick={() => onToggleStatus(product)}>
            {product.isActive ? <PowerOff size={16} /> : <Power size={16} />}
          </button>
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const productExportColumns = [
  { header: "Tên sản phẩm", value: (p) => p.name },
  { header: "Danh mục", value: (p) => p.categoryName },
  { header: "Giá (VNĐ)", value: (p) => p.price },
  { header: "Tồn kho", value: (p) => p.stockQuantity },
  { header: "Mức tồn kho", value: (p) => getStockStatus(p.stockQuantity).label },
  { header: "Trạng thái", value: (p) => getProductStatus(p.isActive).label },
  {
    header: "Đánh giá TB",
    value: (p) => (p.reviewCount > 0 ? p.averageRating.toFixed(1) : ""),
  },
  { header: "Số đánh giá", value: (p) => p.reviewCount },
  { header: "Ngày tạo", value: (p) => formatDate(p.createdAt) },
];
