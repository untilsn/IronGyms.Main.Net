import { Link } from "react-router-dom";
import { formatCurrency } from "@/utils/formatCurrency";

export default function RecentProducts({ products }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-bold tracking-widest text-primary uppercase">
        Sản phẩm gần đây
      </h3>
      <ul className="space-y-4">
        {products.map((p) => (
          <li key={p.id}>
            <Link
              to={`/shop/${p.id}`}
              className="group flex items-center gap-3"
            >
              <img
                src={p.imageUrl}
                alt={p.name}
                className="size-14 shrink-0 rounded-field object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm text-base-content group-hover:text-primary">
                  {p.name}
                </p>
                <p className="text-xs font-semibold text-primary">
                  {formatCurrency(p.price)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
