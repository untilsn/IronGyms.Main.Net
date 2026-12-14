import { CircleHelp, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";

// danger: thao tác khó hoàn tác (huỷ, khoá, xoá) - nút đỏ, mặc định focus vào "Huỷ bỏ" để tránh bấm nhầm.
// warning: cần cân nhắc nhưng không phá huỷ. primary: xác nhận bình thường.
const VARIANTS = {
  danger: {
    icon: TriangleAlert,
    tint: "bg-error/15 text-error",
    button: "error",
  },
  warning: {
    icon: TriangleAlert,
    tint: "bg-warning/15 text-warning",
    button: "primary",
  },
  primary: {
    icon: CircleHelp,
    tint: "bg-primary/15 text-primary",
    button: "primary",
  },
};

// Hộp thoại xác nhận thay cho window.confirm. Dùng trực tiếp khi cần loading
// (vd chờ API xong mới đóng); còn lại nên dùng hook useConfirm() cho gọn.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Xác nhận",
  cancelText = "Huỷ bỏ",
  variant = "primary",
  icon,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);
  const cfg = VARIANTS[variant] ?? VARIANTS.primary;
  const Icon = icon ?? cfg.icon;

  // Khoá cuộn trang, nhận phím Escape, nhốt focus trong hộp thoại và trả focus về chỗ cũ khi đóng.
  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Thao tác nguy hiểm: focus vào nút an toàn; còn lại focus vào nút xác nhận.
    (variant === "danger" ? cancelRef : confirmRef).current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key !== "Tab") return;
      const buttons = [cancelRef.current, confirmRef.current].filter(
        (b) => b && !b.disabled,
      );
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!buttons.includes(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, variant, loading, onCancel]);

  if (!open) return null;

  return createPortal(
    // z-[60]: nằm trên Modal và Drawer (z-50) phòng khi mở xác nhận từ bên trong chúng.
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={() => !loading && onCancel()}
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm motion-reduce:animate-none"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="relative w-full max-w-sm animate-dialog-in rounded-box border border-base-content/10 bg-base-200 p-6 text-center shadow-2xl motion-reduce:animate-none"
      >
        <span
          className={cn(
            "mx-auto flex size-12 items-center justify-center rounded-full",
            cfg.tint,
          )}
        >
          <Icon size={22} aria-hidden="true" />
        </span>

        <h2
          id={titleId}
          className="mt-4 font-display text-lg font-bold tracking-wide"
        >
          {title}
        </h2>

        {description && (
          <p
            id={descId}
            className="mt-2 text-sm leading-relaxed text-base-content/60"
          >
            {description}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            ref={cancelRef}
            variant="outline"
            fullWidth
            disabled={loading}
            onClick={onCancel}
          >
            {cancelText}
          </Button>
          <Button
            ref={confirmRef}
            variant={cfg.button}
            fullWidth
            loading={loading}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
