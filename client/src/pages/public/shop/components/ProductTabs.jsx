import { useState } from "react";
import { cn } from "@/utils/cn";
import ReviewsSection from "./ReviewsSection";

export default function ProductTabs({ product }) {
  const [tab, setTab] = useState("description");

  const tabs = [
    { id: "description", label: "Mô tả" },
    { id: "reviews", label: `Đánh giá (${product.reviewCount})` },
  ];

  return (
    <div className="mt-16">
      <div className="flex gap-8 border-b border-base-content/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "relative pb-4 font-display text-sm font-bold tracking-widest uppercase transition-colors",
              tab === t.id
                ? "text-primary"
                : "text-base-content/40 hover:text-base-content/70",
            )}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>

      <div className="py-8">
        {tab === "description" && (
          <p className="max-w-2xl leading-relaxed text-base-content/70">
            {product.description || "Chưa có mô tả cho sản phẩm này."}
          </p>
        )}
        {tab === "reviews" && <ReviewsSection productId={product.id} />}
      </div>
    </div>
  );
}
