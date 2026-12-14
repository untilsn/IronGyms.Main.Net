import { useState } from "react";
import { Star } from "lucide-react";
import { formatCurrency } from "@/utils/formatCurrency";
import Button from "@/components/ui/Button";
import QuantityStepper from "./QuantityStepper";
import { notify } from "@/utils/toast";
import { useAddCartItem } from "@/hooks/useCart";

export default function ProductInfo({ product }) {
  const [qty, setQty] = useState(1);
  const { mutate: addCartItem, isPending } = useAddCartItem();

  const outOfStock = product.stockQuantity === 0;

  const handleAddToCart = () => {
    addCartItem({
      productId: product.id,
      quantity: qty,
    });
  };

  return (
    <div>
      <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
        {product.categoryName}
      </p>

      <h1 className="mb-4 font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
        {product.name}
      </h1>

      <div className="mb-4 flex items-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={14}
            className={
              i < Math.round(product.averageRating)
                ? "fill-primary text-primary"
                : "text-base-content/20"
            }
          />
        ))}
        <span className="text-sm text-base-content/50">
          ({product.reviewCount} đánh giá)
        </span>
      </div>

      <p className="mb-6 font-display text-3xl font-black text-primary">
        {formatCurrency(product.price)}
      </p>

      <p
        className={`mb-8 text-sm ${outOfStock ? "text-error" : "text-base-content/50"}`}
      >
        {outOfStock
          ? "Tạm hết hàng"
          : `Còn ${product.stockQuantity} sản phẩm trong kho`}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <QuantityStepper
          value={qty}
          onChange={setQty}
          max={product.stockQuantity || 1}
        />
        <Button
          onClick={handleAddToCart}
          disabled={outOfStock}
          loading={isPending}
          fullWidth={false}
          className="rounded-lg"
        >
          Thêm vào giỏ
        </Button>
      </div>
    </div>
  );
}
