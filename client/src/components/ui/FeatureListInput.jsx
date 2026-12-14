import { useState } from "react";
import { Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";

export default function FeatureListInput({ value = [], onChange, max = 12 }) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const text = draft.trim();
    const duplicated = value.some(
      (v) => v.toLowerCase() === text.toLowerCase(),
    );
    if (!text || duplicated || value.length >= max) return;
    onChange([...value, text]);
    setDraft("");
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm text-base-content/80">
        Quyền lợi của gói
      </label>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // không để Enter submit cả form
              add();
            }
          }}
          placeholder="VD: Khu vực cardio"
          maxLength={100}
          className={cn(fieldBaseClass, fieldNormalClass)}
        />
        <Button
          type="button"
          variant="outline"
          fullWidth={false}
          leftIcon={<Plus size={14} />}
          onClick={add}
          className="rounded-lg"
        >
          Thêm
        </Button>
      </div>

      {value.length > 0 && (
        <ul className="mt-3 space-y-2">
          {value.map((feature) => (
            <li
              key={feature}
              className="flex items-center justify-between gap-3 rounded-field bg-base-300 px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate">{feature}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== feature))}
                aria-label={`Xoá "${feature}"`}
                className="shrink-0 text-base-content/40 transition-colors hover:text-error"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-2 text-xs text-base-content/40">
        Gõ giống hệt nhau ở các gói cho cùng một quyền lợi để bảng so sánh gộp
        đúng dòng.
      </p>
    </div>
  );
}
