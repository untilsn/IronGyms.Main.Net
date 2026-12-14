import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  useAdminProductCategories,
  useCreateProduct,
} from "@/hooks/admin/useAdminProducts";

import ProductForm from "./components/ProductForm";

// Trang con /admin/products/new (thay cho Drawer).
export default function ProductCreatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Huỷ/Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/products";

  const { data: categories, isLoading } = useAdminProductCategories();
  const create = useCreateProduct();

  const handleSubmit = (formData) =>
    create.mutate(formData, {
      onSuccess: (result) => {
        // Tạo xong mở luôn trang chi tiết để admin kiểm tra lại.
        const id = result?.data?.id;
        navigate(id ? `/admin/products/${id}` : backTo, {
          replace: true,
          state: { backTo },
        });
      },
    });

  return (
    <>
      <Link
        to={backTo}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Danh sách sản phẩm
      </Link>

      <AdminPageHeader
        title="Thêm sản phẩm"
        description="Điền thông tin, chọn ảnh rồi bấm Lưu. Có thể để ẩn và mở bán sau."
      />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
        </div>
      ) : (
        <ProductForm
          categories={categories}
          submitLabel="Thêm sản phẩm"
          submitting={create.isPending}
          cancelTo={backTo}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
