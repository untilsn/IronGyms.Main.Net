import { useParams, Navigate } from "react-router-dom";
import { useProduct, useProducts } from "@/hooks/useProducts";
import ProductGallery from "./components/ProductGallery";
import ProductInfo from "./components/ProductInfo";
import ProductTabs from "./components/ProductTabs";
import RelatedProducts from "./components/RelatedProducts";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, isLoading, isError } = useProduct(id);
  // Chỉ gọi khi đã có product (cần categoryId) - "enabled" chặn request chạy sớm
  // lúc product còn undefined, tránh gọi API với categoryId=undefined.
  const { data: relatedData } = useProducts(
    { categoryId: product?.categoryId, pageSize: 5 },
    { enabled: Boolean(product) },
  );
  const related = (relatedData?.items ?? [])
    .filter((p) => p.id !== id)
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="wrapper py-24 text-center text-base-content/50">
        Đang tải sản phẩm...
      </div>
    );
  }

  if (isError || !product) return <Navigate to="/shop" replace />;

  return (
    <div className="wrapper py-16 md:py-24">
      <div className="grid gap-12 md:grid-cols-2">
        <ProductGallery image={product.imageUrl} alt={product.name} />
        <ProductInfo product={product} />
      </div>

      <ProductTabs product={product} />
      <RelatedProducts products={related} />
    </div>
  );
}
