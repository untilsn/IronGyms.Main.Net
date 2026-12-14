import { cn } from "@/utils/cn";

export default function CarouselDots({ total, current, onSelect, className }) {
  return (
    <div
      role="tablist"
      aria-label="Chuyển slide"
      className={cn("flex items-center", className)}
    >
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === current}
          aria-label={`Đến mục ${i + 1}`}
          onClick={() => onSelect?.(i)}
          // Khung ngoài kích thước CỐ ĐỊNH - không bao giờ đổi, nên hàng flex
          // không bị tính lại chiều rộng khi dot active thay đổi. Đây là chỗ
          // khắc phục hiện tượng nút Next bị "giật" mỗi khi chuyển slide.
          className="flex h-6 w-6 shrink-0 items-center justify-center"
        >
          <span
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === current
                ? "w-6 bg-primary"
                : "w-1.5 bg-base-300 hover:bg-base-content/40",
            )}
          />
        </button>
      ))}
    </div>
  );
}
