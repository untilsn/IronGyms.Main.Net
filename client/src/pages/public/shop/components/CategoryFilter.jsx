import { cn } from "@/utils/cn";

const itemClass = (active) =>
  cn(
    "flex w-full items-center justify-between rounded-field px-2 py-1.5 text-sm transition-colors",
    active
      ? "bg-primary/10 font-semibold text-primary"
      : "text-base-content/70 hover:bg-base-300",
  );

export default function CategoryFilter({
  categories,
  activeId,
  onSelect,
  totalCount,
}) {
  return (
    <div className="pb-6">
      <h3 className="mb-4 text-xs font-bold tracking-widest text-primary uppercase">
        Danh mục
      </h3>
      <ul className="space-y-1">
        <li>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={itemClass(activeId === null)}
          >
            <span>Tất cả</span>
            <span className="text-xs text-base-content/40">{totalCount}</span>
          </button>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              type="button"
              onClick={() => onSelect(cat.id)}
              className={itemClass(activeId === cat.id)}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-base-content/40 ">
                {cat.productCount}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
