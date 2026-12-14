import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { useCreateProductCategory } from "@/hooks/admin/useAdminProducts";

import CategoryForm from "./components/CategoryForm";

// Trang con /admin/product-categories/new.
export default function ProductCategoryCreatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const backTo = location.state?.backTo ?? "/admin/product-categories";
  const create = useCreateProductCategory();

  const handleSubmit = (values) =>
    create.mutate(
      { name: values.name },
      {
        onSuccess: (result) => {
          // Tạo xong mở luôn trang chi tiết để admin kiểm tra lại.
          const id = result?.data?.id;
          navigate(id ? `/admin/product-categories/${id}` : backTo, {
            replace: true,
            state: { backTo },
          });
        },
      },
    );

  return (
    <>
      <Link
        to={backTo}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Danh mục sản phẩm
      </Link>

      <AdminPageHeader
        title="Thêm danh mục"
        description="Danh mục mới được mở ngay và dùng được khi thêm sản phẩm."
      />

      <CategoryForm
        submitLabel="Thêm danh mục"
        submitting={create.isPending}
        cancelTo={backTo}
        onSubmit={handleSubmit}
      />
    </>
  );
}
