import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import {
  useAdminProduct,
  useAdminProductCategories,
  useUpdateProduct,
} from "@/hooks/admin/useAdminProducts";

import ProductForm from "./components/ProductForm";

// Trang con /admin/products/:id/edit (thay cho Drawer).
function ProductEditContent({ id }) {
  const location = useLocation();
  const navigate = useNavigate();
  const backTo = location.state?.backTo; // địa chỉ danh sách (kèm bộ lọc) để chuyền tiếp
  const detailUrl = `/admin/products/${id}`;

  const { data: product, isLoading, isError, refetch } = useAdminProduct(id);
  const { data: categories, isLoading: loadingCategories } =
    useAdminProductCategories();
  const update = useUpdateProduct();

  const handleSubmit = (formData) =>
    update.mutate(
      { id, formData },
      {
        onSuccess: () =>
          navigate(detailUrl, { replace: true, state: { backTo } }),
      },
    );

  const back = (
    <Link
      to={detailUrl}
      state={{ backTo }}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Chi tiết sản phẩm
    </Link>
  );

  if (isLoading || loadingCategories) {
    return (
      <>
        {back}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
        </div>
      </>
    );
  }

  if (isError || !product) {
    return (
      <>
        {back}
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
      {back}
      <AdminPageHeader title="Chỉnh sửa sản phẩm" description={product.name} />
      {/* key theo lần cập nhật cuối: lưu xong hoặc dữ liệu đổi thì form dựng lại từ dữ liệu mới */}
      <ProductForm
        key={product.updatedAt ?? "new"}
        product={product}
        categories={categories}
        submitLabel="Lưu thay đổi"
        submitting={update.isPending}
        cancelTo={detailUrl}
        cancelState={{ backTo }}
        onSubmit={handleSubmit}
      />
    </>
  );
}

// key={id}: đổi sang sản phẩm khác thì dựng lại toàn bộ.
export default function ProductEditPage() {
  const { id } = useParams();
  return <ProductEditContent key={id} id={id} />;
}
