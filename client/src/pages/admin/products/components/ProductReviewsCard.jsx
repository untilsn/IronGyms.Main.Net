import { MessageSquareText } from "lucide-react";
import { useState } from "react";

import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useProductReviews } from "@/hooks/useProducts";
import { formatDate } from "@/utils/formatDateTime";

import { StarRow } from "./ProductHeroCard";

const STEP = 5;

// Đánh giá của khách (chỉ xem). Dùng endpoint công khai nên xem được cả khi sản phẩm đã ẩn.
export default function ProductReviewsCard({ productId, averageRating, reviewCount }) {
  const [size, setSize] = useState(STEP);
  const { data, isLoading, isFetching, isError } = useProductReviews(productId, {
    page: 1,
    pageSize: size,
  });

  const items = data?.items ?? [];
  const total = data?.totalCount ?? reviewCount;

  return (
    <AdminCard
      title="Đánh giá của khách"
      icon={MessageSquareText}
      action={
        reviewCount > 0 && (
          <span className="flex items-center gap-2 text-sm">
            <StarRow value={averageRating} />
            <span className="font-medium">{averageRating.toFixed(1)}</span>
            <span className="text-base-content/50">· {reviewCount} đánh giá</span>
          </span>
        )
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-field bg-base-300/60" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-error">Không tải được đánh giá.</p>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-base-content/40">
          Chưa có khách nào đánh giá sản phẩm này.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-base-content/10">
            {items.map((review) => (
              <li key={review.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                <Avatar name={review.userFullName} className="size-9" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-sm font-medium">{review.userFullName}</span>
                    <StarRow value={review.rating} size={12} />
                    <span className="text-xs text-base-content/40">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-base-content/75">
                      {review.comment}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {items.length < total && (
            <div className="mt-5 text-center">
              <Button
                size="sm"
                variant="outline"
                fullWidth={false}
                loading={isFetching}
                onClick={() => setSize((n) => n + STEP)}
              >
                Xem thêm ({total - items.length})
              </Button>
            </div>
          )}
        </>
      )}
    </AdminCard>
  );
}
