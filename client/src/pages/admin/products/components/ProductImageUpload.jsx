import { ImagePlus, Package, RotateCcw, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import Button from "@/components/ui/Button";
import { PRODUCT_IMAGE } from "@/schemas/productSchema";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";
import { notify } from "@/utils/toast";

// Ô ảnh vuông 1:1 (backend cắt vuông 500x500 khi upload nên xem trước cũng vuông cho khớp).
// `file` là ảnh mới vừa chọn (chưa lưu), `currentUrl` là ảnh đang có trên máy chủ.
export default function ProductImageUpload({ file, currentUrl, onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const shown = preview ?? getImageUrl(currentUrl);

  const pick = (picked) => {
    if (!picked) return;
    if (!PRODUCT_IMAGE.types.includes(picked.type)) {
      notify.error("Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP");
      return;
    }
    if (picked.size > PRODUCT_IMAGE.maxBytes) {
      notify.error("Ảnh vượt quá 5MB");
      return;
    }
    onChange(picked);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div>
      <button
        type="button"
        onClick={openPicker}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        aria-label={shown ? "Đổi ảnh sản phẩm" : "Chọn ảnh sản phẩm"}
        className={cn(
          "group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-box border border-dashed bg-base-100 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
          dragging
            ? "border-primary bg-primary/5"
            : "border-base-content/20 hover:border-base-content/40",
        )}
      >
        {shown ? (
          <>
            <img src={shown} alt="Ảnh sản phẩm" className="size-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 text-sm font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Upload size={16} /> Đổi ảnh
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-2 px-6 text-center text-base-content/50">
            <span className="flex size-12 items-center justify-center rounded-full bg-base-300">
              <ImagePlus size={22} />
            </span>
            <span className="text-sm font-medium text-base-content/80">
              Kéo thả hoặc bấm để chọn ảnh
            </span>
          </span>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={PRODUCT_IMAGE.types.join(",")}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = ""; // cho phép chọn lại đúng file vừa bỏ
        }}
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-base-content/40">
          JPEG, PNG, WEBP · tối đa 5MB. Ảnh được cắt vuông khi lưu.
        </p>
        {file && (
          <Button
            type="button"
            size="xs"
            variant="ghost"
            fullWidth={false}
            leftIcon={<RotateCcw size={12} />}
            onClick={() => onChange(null)}
            className="shrink-0"
          >
            Bỏ ảnh mới
          </Button>
        )}
      </div>

      {!shown && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-base-content/40">
          <Package size={12} /> Chưa có ảnh: cửa hàng sẽ hiện khung trống.
        </p>
      )}
    </div>
  );
}
