import { cn } from "@/utils/cn";

// Chuyên môn lưu dạng chuỗi tự do ("Yoga, Gym cơ bản") nên tách theo dấu phẩy thành các nhãn nhỏ.
// `max`: số nhãn tối đa, phần dư gộp thành "+n" (rê chuột để xem đủ).
export default function SpecializationTags({
  value,
  max,
  emptyText = "Chưa cập nhật",
  className,
}) {
  const tags = (value ?? "")
    .split(/[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tags.length === 0) {
    return <span className="text-sm text-base-content/40">{emptyText}</span>;
  }

  const shown = max ? tags.slice(0, max) : tags;
  const hidden = tags.slice(shown.length);

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {shown.map((tag, i) => (
        <span
          key={`${tag}-${i}`}
          className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-primary"
        >
          {tag}
        </span>
      ))}
      {hidden.length > 0 && (
        <span
          title={hidden.join(", ")}
          className="rounded-full bg-base-300 px-2.5 py-0.5 text-xs text-base-content/60"
        >
          +{hidden.length}
        </span>
      )}
    </div>
  );
}
