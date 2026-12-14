import { ExternalLink, Package, Star } from "lucide-react";
import { Link } from "react-router-dom";

import Pill from "@/components/ui/Pill";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";
import { getProductStatus, getStockStatus } from "@/utils/productStatus";

export function StarRow({ value, size = 14 }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value.toFixed(1)} trên 5 sao`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={
            i < Math.round(value)
              ? "fill-primary text-primary"
              : "text-base-content/20"
          }
        />
      ))}
    </span>
  );
}

// Thẻ đầu trang chi tiết: ảnh vuông bên trái, bên phải là tên, giá và các nhãn trạng thái.
export default function ProductHeroCard({ product }) {
  const imageUrl = getImageUrl(product.imageUrl);

  return (
    <section className="flex flex-col gap-6 rounded-box border border-base-content/10 bg-base-200 p-6 sm:flex-row">
      <div className="aspect-square w-full shrink-0 overflow-hidden rounded-box bg-base-300 sm:w-56 md:w-64">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-base-content/30">
            <Package size={40} />
            <span className="text-xs">Chưa có ảnh</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          {product.categoryName}
        </p>
        <h1 className="heading-vn mt-1.5 font-display text-2xl font-bold md:text-3xl">
          {product.name}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {product.reviewCount > 0 ? (
            <>
              <StarRow value={product.averageRating} />
              <span className="font-medium">{product.averageRating.toFixed(1)}</span>
              <span className="text-base-content/50">({product.reviewCount} đánh giá)</span>
            </>
          ) : (
            <span className="text-base-content/40">Chưa có đánh giá</span>
          )}
        </div>

        <p className="mt-5 font-display text-4xl font-bold text-primary">
          {formatCurrency(product.price)}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Pill cfg={getProductStatus(product.isActive)} />
          <Pill cfg={getStockStatus(product.stockQuantity)} />
        </div>

        {/* Đẩy xuống đáy thẻ khi ảnh cao hơn nội dung */}
        <div className="mt-auto pt-6">
          {product.isActive ? (
            <Link
              to={`/shop/${product.id}`}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary",
              )}
            >
              <ExternalLink size={14} /> Xem trang sản phẩm ngoài cửa hàng
            </Link>
          ) : (
            <p className="text-sm text-base-content/40">
              Sản phẩm đang ẩn nên khách không thấy ở cửa hàng.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
