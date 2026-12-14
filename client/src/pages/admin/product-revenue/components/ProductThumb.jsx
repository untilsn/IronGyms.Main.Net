import { Package } from "lucide-react";

import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";

// Ảnh nhỏ của sản phẩm. alt rỗng vì tên sản phẩm luôn nằm ngay cạnh.
export default function ProductThumb({ src, className }) {
  const url = getImageUrl(src);
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-base-300",
        className,
      )}
    >
      {url ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <Package size={18} className="text-base-content/30" />
      )}
    </div>
  );
}
