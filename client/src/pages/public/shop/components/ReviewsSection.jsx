import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Star } from "lucide-react";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { notify } from "@/utils/toast";
import { formatDateTime } from "@/utils/formatDateTime";
import { useAuthStore } from "@/store/useAuthStore";
import { useProductReviews, useAddProductReview } from "@/hooks/useProducts";

const reviewSchema = z.object({
  rating: z.number().min(1, "Vui lòng chọn số sao"),
  comment: z.string().max(1000).optional(),
});

function StarRatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          aria-label={`${i} sao`}
        >
          <Star
            size={22}
            className={
              i <= (hover || value)
                ? "fill-primary text-primary"
                : "text-base-content/20"
            }
          />
        </button>
      ))}
    </div>
  );
}

export default function ReviewsSection({ productId }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, isLoading } = useProductReviews(productId, {
    page: 1,
    pageSize: 10,
  });
  const addReview = useAddProductReview(productId);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  const onSubmit = (values) => {
    addReview.mutate(values, {
      onSuccess: () => {
        notify.success("Cảm ơn bạn đã đánh giá sản phẩm!");
        reset({ rating: 0, comment: "" });
      },
      onError: (error) => notify.apiError(error, "Gửi đánh giá thất bại"),
    });
  };

  const reviews = data?.items ?? [];

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <div className="space-y-6">
        {isLoading && (
          <p className="text-sm text-base-content/50">Đang tải đánh giá...</p>
        )}
        {!isLoading && reviews.length === 0 && (
          <p className="text-sm text-base-content/50">
            Chưa có đánh giá nào cho sản phẩm này.
          </p>
        )}

        {reviews.map((r) => (
          <div
            key={r.id}
            className="rounded-box border border-base-content/10 bg-base-200 p-5"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-sm font-bold uppercase">
                {r.userFullName}
              </p>
              <span className="text-xs text-base-content/40">
                {formatDateTime(r.createdAt)}
              </span>
            </div>
            <div className="mb-2 flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  className={
                    i < r.rating
                      ? "fill-primary text-primary"
                      : "text-base-content/20"
                  }
                />
              ))}
            </div>
            {r.comment && (
              <p className="text-sm text-base-content/70">{r.comment}</p>
            )}
          </div>
        ))}
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <h3 className="font-display text-sm font-bold tracking-widest text-primary uppercase">
            Viết đánh giá
          </h3>

          <div>
            <label className="mb-1.5 block text-sm text-base-content/80">
              Đánh giá
            </label>
            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <StarRatingInput
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.rating && (
              <p className="mt-1 text-xs text-error">{errors.rating.message}</p>
            )}
          </div>

          <Controller
            name="comment"
            control={control}
            render={({ field }) => (
              <Textarea
                label="Nhận xét"
                register={field}
                error={errors.comment?.message}
                placeholder="Chia sẻ trải nghiệm của bạn..."
              />
            )}
          />

          <Button
            type="submit"
            fullWidth
            loading={addReview.isPending}
            className="rounded-lg"
          >
            Gửi đánh giá
          </Button>
        </form>
      ) : (
        <p className="self-start text-sm text-base-content/50">
          Đăng nhập để viết đánh giá cho sản phẩm này.
        </p>
      )}
    </div>
  );
}
