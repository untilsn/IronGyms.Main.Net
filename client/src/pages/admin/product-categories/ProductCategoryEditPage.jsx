import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import {
  useAdminProductCategory,
  useUpdateProductCategory,
} from "@/hooks/admin/useAdminProducts";

import CategoryForm from "./components/CategoryForm";

// Trang con /admin/product-categories/:id/edit.
function CategoryEditContent({ id }) {
  const location = useLocation();
  const navigate = useNavigate();
  const backTo = location.state?.backTo; // địa chỉ danh sách (kèm bộ lọc) để chuyền tiếp
  const detailUrl = `/admin/product-categories/${id}`;

  const { data: category, isLoading, isError, refetch } = useAdminProductCategory(id);
  const update = useUpdateProductCategory();

  const handleSubmit = (values) =>
    update.mutate(
      { id, payload: { name: values.name, isActive: values.isActive } },
      { onSuccess: () => navigate(detailUrl, { replace: true, state: { backTo } }) },
    );

  const back = (
    <Link
      to={detailUrl}
      state={{ backTo }}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Chi tiết danh mục
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {back}
        <div className="h-48 animate-pulse rounded-box bg-base-200" />
      </>
    );
  }

  if (isError || !category) {
    return (
      <>
        {back}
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

  return (
    <>
      {back}
      <AdminPageHeader title="Chỉnh sửa danh mục" description={category.name} />
      <CategoryForm
        key={`${category.name}-${category.isActive}`}
        category={category}
        showStatus
        submitLabel="Lưu thay đổi"
        submitting={update.isPending}
        cancelTo={detailUrl}
        cancelState={{ backTo }}
        onSubmit={handleSubmit}
      />
    </>
  );
}

// key={id}: đổi sang danh mục khác thì dựng lại toàn bộ.
export default function ProductCategoryEditPage() {
  const { id } = useParams();
  return <CategoryEditContent key={id} id={id} />;
}
