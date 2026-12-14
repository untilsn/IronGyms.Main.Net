import { AlertTriangle, Boxes, CircleCheck, Info, PackageX } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import Pill from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  LOW_STOCK_THRESHOLD,
  getProductStatus,
  getStockKey,
  getStockStatus,
} from "@/utils/productStatus";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-sm text-base-content/55">{label}</dt>
      <dd className="min-w-0 text-right text-sm break-words">{children}</dd>
    </div>
  );
}

// Thông tin định danh: danh mục, trạng thái, mã và mốc thời gian.
export function ProductInfoCard({ product }) {
  return (
    <AdminCard title="Thông tin chung" icon={Info}>
      <dl className="divide-y divide-base-content/10">
        <Row label="Danh mục">
          <Link
            to={`/admin/product-categories/${product.categoryId}`}
            className="transition-colors hover:text-primary"
          >
            {product.categoryName}
          </Link>
        </Row>
        <Row label="Trạng thái">
          <Pill cfg={getProductStatus(product.isActive)} />
        </Row>
        <Row label="Mã sản phẩm">
          <span className="font-mono text-xs text-base-content/70" title={product.id}>
            {product.id.slice(0, 8)}…
          </span>
        </Row>
        <Row label="Ngày tạo">{formatDateTime(product.createdAt) || "—"}</Row>
        <Row label="Cập nhật lần cuối">
          {formatDateTime(product.updatedAt) || (
            <span className="text-base-content/40">Chưa cập nhật</span>
          )}
        </Row>
      </dl>
    </AdminCard>
  );
}

const STOCK_NOTE = {
  in: { icon: CircleCheck, text: "Tồn kho ổn định.", className: "text-success" },
  low: {
    icon: AlertTriangle,
    text: `Chỉ còn từ 1 đến ${LOW_STOCK_THRESHOLD} sản phẩm, nên nhập thêm hàng.`,
    className: "text-warning",
  },
  out: {
    icon: PackageX,
    text: "Đã hết hàng, khách không đặt mua được cho đến khi bổ sung.",
    className: "text-error",
  },
};

const METER_CLASS = { in: "bg-success", low: "bg-warning", out: "bg-error" };

// Thẻ kho hàng: số lượng lớn + thanh mức tồn (đầy tại 3 lần ngưỡng cảnh báo) + lời nhắc theo mức.
export function ProductStockCard({ product, editTo, editState }) {
  const key = getStockKey(product.stockQuantity);
  const note = STOCK_NOTE[key];
  const NoteIcon = note.icon;
  const pct = Math.min(100, (product.stockQuantity / (LOW_STOCK_THRESHOLD * 3)) * 100);

  return (
    <AdminCard title="Kho hàng" icon={Boxes}>
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-4xl font-bold tabular-nums">
          {product.stockQuantity}
          <span className="ml-1.5 text-sm font-medium text-base-content/45">sản phẩm</span>
        </p>
        <Pill cfg={getStockStatus(product.stockQuantity)} />
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-base-300"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={LOW_STOCK_THRESHOLD * 3}
        aria-valuenow={Math.min(product.stockQuantity, LOW_STOCK_THRESHOLD * 3)}
        aria-label="Mức tồn kho"
      >
        <div
          className={cn("h-full rounded-full transition-all", METER_CLASS[key])}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className={cn("mt-4 flex items-start gap-2 text-sm", note.className)}>
        <NoteIcon size={16} className="mt-0.5 shrink-0" />
        {note.text}
      </p>

      <Link
        to={editTo}
        state={editState}
        className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
      >
        Cập nhật số lượng
      </Link>
    </AdminCard>
  );
}
