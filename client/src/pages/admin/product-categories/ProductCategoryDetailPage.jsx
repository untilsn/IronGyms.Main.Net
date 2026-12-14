import { ArrowLeft, Info, Package, Pencil, Power, PowerOff, Tags } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminStatTile from "@/components/admin/AdminStatTile";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import {
  useAdminProductCategory,
  useAdminProducts,
  useUpdateProductCategory,
} from "@/hooks/admin/useAdminProducts";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { getImageUrl } from "@/utils/getImageUrl";
import {
  getProductStatus,
  getStockStatus,
} from "@/utils/productStatus";

const PREVIEW_SIZE = 5;

// Sản phẩm thuộc danh mục: chỉ xem nhanh vài sản phẩm mới nhất, xem đủ ở trang Sản phẩm (đã lọc sẵn).
function CategoryProductsCard({ categoryId, total, items, isLoading }) {
  return (
    <AdminCard
      title="Sản phẩm trong danh mục"
      icon={Package}
      action={
        total > 0 && (
          <Link
            to={`/admin/products?category=${categoryId}`}
            className="text-sm font-medium text-primary hover:underline"
          >
            Xem tất cả ({total})
          </Link>
        )
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-field bg-base-300/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-base-content/40">
          Chưa có sản phẩm nào trong danh mục này.
        </p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-field bg-base-300 text-base-content/30">
                {p.imageUrl ? (
                  <img src={getImageUrl(p.imageUrl)} alt={p.name} loading="lazy" className="size-full object-cover" />
                ) : (
                  <Package size={20} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/admin/products/${p.id}`}
                  className="line-clamp-1 font-medium transition-colors hover:text-primary"
                >
                  {p.name}
                </Link>
                <p className="text-xs text-base-content/50">
                  {formatCurrency(p.price)} · còn {p.stockQuantity}
                </p>
              </div>
              <div className="hidden gap-2 sm:flex">
                <Pill cfg={getStockStatus(p.stockQuantity)} />
                <Pill cfg={getProductStatus(p.isActive)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}

function CategoryDetailContent({ id }) {
  const location = useLocation();
  const confirm = useConfirm();
  const backTo = location.state?.backTo ?? "/admin/product-categories";
  const editTo = `/admin/product-categories/${id}/edit`;

  const { data: category, isLoading, isError, refetch } = useAdminProductCategory(id);
  const products = useAdminProducts({
    categoryId: id,
    sort: "newest",
    page: 1,
    pageSize: PREVIEW_SIZE,
  });
  const update = useUpdateProductCategory();

  const total = products.data?.totalCount;

  const handleToggleStatus = async () => {
    const next = !category.isActive;
    const ok = await confirm({
      title: next ? "Mở lại danh mục?" : "Ẩn danh mục?",
      description: next
        ? `Danh mục "${category.name}" sẽ hiện lại ở bộ lọc cửa hàng.`
        : `Danh mục "${category.name}" sẽ ẩn khỏi bộ lọc cửa hàng. Chỉ ẩn được khi không còn sản phẩm đang bán thuộc danh mục này.`,
      confirmText: next ? "Mở lại" : "Ẩn danh mục",
      variant: next ? "primary" : "warning",
    });
    if (ok)
      update.mutate({ id, payload: { name: category.name, isActive: next } });
  };

  const topBar = (actions) => (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-base-content/60 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} /> Danh mục sản phẩm
        </Link>
        <span className="text-base-content/30">/</span>
        <span className="text-base-content/80">Chi tiết</span>
      </nav>
      {actions}
    </div>
  );

  if (isLoading) {
    return (
      <>
        {topBar(null)}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-72 animate-pulse rounded-box bg-base-200" />
          <div className="h-56 animate-pulse rounded-box bg-base-200" />
        </div>
      </>
    );
  }

  if (isError || !category) {
    return (
      <>
        {topBar(null)}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy danh mục hoặc không tải được thông tin.
          </p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  const hiddenCount = total == null ? null : Math.max(0, total - category.productCount);

  return (
    <>
      {topBar(
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            fullWidth={false}
            disabled={update.isPending}
            leftIcon={category.isActive ? <PowerOff size={14} /> : <Power size={14} />}
            onClick={handleToggleStatus}
          >
            {category.isActive ? "Ẩn danh mục" : "Mở lại danh mục"}
          </Button>
          <Button
            size="sm"
            fullWidth={false}
            to={editTo}
            state={{ backTo }}
            leftIcon={<Pencil size={14} />}
          >
            Chỉnh sửa
          </Button>
        </div>,
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section className="flex items-center gap-5 rounded-box border border-base-content/10 bg-base-200 p-6">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-box bg-primary/10 text-primary">
              <Tags size={28} />
            </span>
            <div className="min-w-0">
              <h1 className="heading-vn font-display text-2xl font-bold md:text-3xl">
                {category.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <Pill cfg={getProductStatus(category.isActive)} />
              </div>
            </div>
          </section>

          <div className="grid gap-3 sm:grid-cols-3">
            <AdminStatTile
              label="Đang bán"
              value={category.productCount}
              hint="Sản phẩm đang bán"
              tone="success"
            />
            <AdminStatTile
              label="Đã ẩn"
              value={hiddenCount ?? "—"}
              hint="Sản phẩm đã ẩn"
              tone="warning"
            />
            <AdminStatTile
              label="Tổng"
              value={total ?? "—"}
              hint="Mọi sản phẩm của danh mục"
              tone="primary"
            />
          </div>

          <CategoryProductsCard
            categoryId={id}
            total={total ?? 0}
            items={products.data?.items ?? []}
            isLoading={products.isLoading}
          />
        </div>

        <div className="lg:sticky lg:top-6">
          <AdminCard title="Thông tin chung" icon={Info}>
            <dl className="divide-y divide-base-content/10">
              <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
                <dt className="text-sm text-base-content/55">Trạng thái</dt>
                <dd><Pill cfg={getProductStatus(category.isActive)} /></dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-sm text-base-content/55">Mã danh mục</dt>
                <dd className="font-mono text-xs text-base-content/70" title={category.id}>
                  {category.id.slice(0, 8)}…
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-3 last:pb-0">
                <dt className="text-sm text-base-content/55">Ngày tạo</dt>
                <dd className="text-sm">{formatDateTime(category.createdAt) || "—"}</dd>
              </div>
            </dl>
          </AdminCard>
        </div>
      </div>
    </>
  );
}

// key={id}: đổi sang danh mục khác thì dựng lại toàn bộ.
export default function ProductCategoryDetailPage() {
  const { id } = useParams();
  return <CategoryDetailContent key={id} id={id} />;
}
