import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";

export default function ProductCard({ product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-box border border-base-content/5 bg-base-200 transition-colors hover:bg-base-300">
      <Link
        to={`/shop/${product.id}`}
        className="relative block aspect-[4/5] overflow-hidden"
      >
        <img
          src={getImageUrl(product.imageUrl)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={12}
              className={
                i < Math.round(product.averageRating)
                  ? "fill-primary text-primary"
                  : "text-base-content/20"
              }
            />
          ))}
          <span className="ml-1 text-xs text-base-content/40">
            ({product.reviewCount})
          </span>
        </div>

        <Link
          to={`/shop/${product.id}`}
          className="font-display text-sm font-bold tracking-wide uppercase hover:text-primary"
        >
          {product.name}
        </Link>

        <span className="mt-auto pt-2 font-display text-lg font-black text-primary">
          {formatCurrency(product.price)}
        </span>
      </div>
    </div>
  );
}
