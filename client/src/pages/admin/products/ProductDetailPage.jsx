import { ArrowLeft, Pencil, Power, PowerOff } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminStatTile from "@/components/admin/AdminStatTile";
import Button from "@/components/ui/Button";
import {
  useAdminProduct,
  useSetProductStatus,
} from "@/hooks/admin/useAdminProducts";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCurrency } from "@/utils/formatCurrency";

import ProductHeroCard from "./components/ProductHeroCard";
import { ProductInfoCard, ProductStockCard } from "./components/ProductMetaCards";
import ProductReviewsCard from "./components/ProductReviewsCard";

function PageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        <div className="h-72 animate-pulse rounded-box bg-base-200" />
        <div className="h-24 animate-pulse rounded-box bg-base-200" />
        <div className="h-48 animate-pulse rounded-box bg-base-200" />
      </div>
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-box bg-base-200" />
        <div className="h-48 animate-pulse rounded-box bg-base-200" />
      </div>
    </div>
  );
}

function ProductDetailContent({ id }) {
  const location = useLocation();
  const confirm = useConfirm();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/products";
  const editTo = `/admin/products/${id}/edit`;
  const editState = { backTo };

  const { data: product, isLoading, isError, refetch } = useAdminProduct(id);
  const setStatus = useSetProductStatus();

  const handleToggleStatus = async () => {
    const next = !product.isActive;
    const ok = await confirm({
      title: next ? "Mở bán lại sản phẩm?" : "Ẩn sản phẩm?",
      description: next
        ? `"${product.name}" sẽ hiện lại ở cửa hàng và khách có thể đặt mua.`
        : `"${product.name}" sẽ ẩn khỏi cửa hàng. Giỏ hàng chưa thanh toán và đơn cũ vẫn giữ nguyên.`,
      confirmText: next ? "Mở bán lại" : "Ẩn sản phẩm",
      variant: next ? "primary" : "warning",
    });
    if (ok) setStatus.mutate({ id, isActive: next });
  };

  // Hàng đầu trang: đường dẫn bên trái, thao tác chính bên phải.
  const topBar = (actions) => (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-base-content/60 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} /> Sản phẩm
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
        <PageSkeleton />
      </>
    );
  }

  if (isError || !product) {
    return (
      <>
        {topBar(null)}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy sản phẩm hoặc không tải được thông tin.
          </p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      {topBar(
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            fullWidth={false}
            disabled={setStatus.isPending}
            leftIcon={product.isActive ? <PowerOff size={14} /> : <Power size={14} />}
            onClick={handleToggleStatus}
          >
            {product.isActive ? "Ẩn sản phẩm" : "Mở bán lại"}
          </Button>
          <Button
            size="sm"
            fullWidth={false}
            to={editTo}
            state={editState}
            leftIcon={<Pencil size={14} />}
          >
            Chỉnh sửa
          </Button>
        </div>,
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Cột chính: nhận diện sản phẩm -> số liệu bán hàng -> mô tả -> đánh giá */}
        <div className="min-w-0 space-y-6">
          <ProductHeroCard product={product} />

          <div className="grid gap-3 sm:grid-cols-3">
            <AdminStatTile
              label="Đã bán"
              value={product.soldQuantity}
              hint="Từ các đơn đã hoàn tất"
              tone="success"
              valueClassName="text-2xl"
            />
            <AdminStatTile
              label="Doanh thu"
              value={formatCurrency(product.revenue)}
              hint="Từ các đơn đã hoàn tất"
              tone="primary"
              valueClassName="text-2xl"
            />
            <AdminStatTile
              label="Số đơn"
              value={product.orderCount}
              hint="Đơn có sản phẩm này"
              tone="info"
              valueClassName="text-2xl"
            />
          </div>

          <AdminCard title="Mô tả sản phẩm">
            {product.description ? (
              <p className="leading-relaxed whitespace-pre-line text-base-content/85">
                {product.description}
              </p>
            ) : (
              <p className="text-base-content/40">
                Chưa có mô tả.{" "}
                <Link
                  to={editTo}
                  state={editState}
                  className="text-primary hover:underline"
                >
                  Thêm mô tả
                </Link>
              </p>
            )}
          </AdminCard>

          <ProductReviewsCard
            productId={product.id}
            averageRating={product.averageRating}
            reviewCount={product.reviewCount}
          />
        </div>

        {/* Cột phụ dính khi cuộn: thông tin tra cứu nhanh */}
        <div className="space-y-6 lg:sticky lg:top-6">
          <ProductStockCard product={product} editTo={editTo} editState={editState} />
          <ProductInfoCard product={product} />
        </div>
      </div>
    </>
  );
}

// key={id}: đổi sang sản phẩm khác thì dựng lại toàn bộ.
export default function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}
