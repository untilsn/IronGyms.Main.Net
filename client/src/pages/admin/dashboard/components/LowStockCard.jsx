import { Link } from "react-router-dom";

import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";

import DashboardPanel, { PanelEmpty } from "./DashboardPanel";

export default function LowStockCard({ items, count, threshold, to, canOpen }) {
  return (
    <DashboardPanel title="Sản phẩm sắp hết hàng" to={to}>
      {items.length === 0 ? (
        <PanelEmpty>Tồn kho của mọi sản phẩm đang ổn.</PanelEmpty>
      ) : (
        <>
          <ul className="px-5 py-2">
            {items.map((p) => {
              const image = getImageUrl(p.imageUrl);
              const row = (
                <>
                  <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-field bg-base-300">
                    {image && (
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {p.name}
                    </span>
                    <span className="block truncate text-xs text-base-content/50">
                      {p.categoryName}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                      p.stockQuantity === 0
                        ? "bg-error/15 text-error"
                        : "bg-warning/15 text-warning",
                    )}
                  >
                    {p.stockQuantity === 0 ? "Hết hàng" : `Còn ${p.stockQuantity}`}
                  </span>
                </>
              );

              return (
                <li
                  key={p.id}
                  className="border-b border-base-content/5 last:border-b-0"
                >
                  {canOpen ? (
                    <Link
                      to={`/admin/products/${p.id}`}
                      className="-mx-2 flex items-center gap-3 rounded-field px-2 py-3 transition-colors hover:bg-base-content/5"
                    >
                      {row}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 py-3">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="border-t border-base-content/10 px-5 py-3 text-xs text-base-content/40">
            Tồn kho từ {threshold} trở xuống
            {count > items.length ? ` · ${count} sản phẩm tất cả` : ""}.
          </p>
        </>
      )}
    </DashboardPanel>
  );
}
