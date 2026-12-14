import AdminStatTile from "@/components/admin/AdminStatTile";
import { cn } from "@/utils/cn";

// Ô thống kê bấm được: nhấn vào thì áp luôn bộ lọc tương ứng xuống bảng bên dưới.
// `selected` vẽ viền nổi bật; các prop còn lại truyền thẳng cho AdminStatTile.
export default function AdminFilterTile({ selected, onClick, ...tile }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "cursor-pointer rounded-box text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-primary/40",
        selected && "ring-2 ring-primary/60",
      )}
    >
      <AdminStatTile {...tile} className="h-full" />
    </button>
  );
}
