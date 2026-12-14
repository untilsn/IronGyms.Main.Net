// components/ui/PasswordToggleButton.jsx
import { Eye, EyeOff } from "lucide-react";

export default function PasswordToggleButton({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      tabIndex={-1}
      aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
      className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/40 transition-colors hover:text-base-content/80"
    >
      {visible ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );
}
