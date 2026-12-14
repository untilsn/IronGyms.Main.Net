import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, Pencil, Plus, Power, PowerOff, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import {
  useAdminProductCategories,
  useCreateProductCategory,
  useUpdateProductCategory,
} from "@/hooks/admin/useAdminProducts";
import { useConfirm } from "@/hooks/useConfirm";
import { categorySchema } from "@/schemas/productSchema";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldErrorClass, fieldNormalClass } from "@/utils/fieldStyles";
import { getProductStatus } from "@/utils/productStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-40";

function AddCategoryForm() {
  const create = useCreateProductCategory();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(categorySchema), defaultValues: { name: "" } });

  const onSubmit = (values) =>
    create.mutate({ name: values.name }, { onSuccess: () => reset() });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-wrap items-start gap-3">
      <div className="min-w-64 flex-1">
        <input
          aria-label="Tên danh mục mới"
          placeholder="Tên danh mục mới, VD: Thực phẩm bổ sung"
          maxLength={100}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
          className={cn(fieldBaseClass, errors.name ? fieldErrorClass : fieldNormalClass)}
        />
        {errors.name && (
          <p role="alert" className="mt-1 text-xs text-error">
            {errors.name.message}
          </p>
        )}
      </div>
      <Button type="submit" size="md" fullWidth={false} loading={create.isPending} leftIcon={<Plus size={16} />}>
        Thêm danh mục
      </Button>
    </form>
  );
}

// Sửa tên ngay trên dòng (không mở khung mới). Enter để lưu, Esc để huỷ.
function CategoryRow({ category }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [error, setError] = useState("");
  const update = useUpdateProductCategory();
  const confirm = useConfirm();

  const startEdit = () => {
    setName(category.name);
    setError("");
    setEditing(true);
  };

  const save = () => {
    const parsed = categorySchema.safeParse({ name });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (parsed.data.name === category.name) {
      setEditing(false);
      return;
    }
    update.mutate(
      { id: category.id, payload: { name: parsed.data.name, isActive: category.isActive } },
      { onSuccess: () => setEditing(false) },
    );
  };

  const toggle = async () => {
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
      update.mutate({ id: category.id, payload: { name: category.name, isActive: next } });
  };

  return (
    <tr className="transition-colors hover:bg-base-300/30">
      <td className="px-4 py-3 align-middle">
        {editing ? (
          <div>
            <input
              autoFocus
              aria-label="Tên danh mục"
              value={name}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") setEditing(false);
              }}
              className={cn(fieldBaseClass, error ? fieldErrorClass : fieldNormalClass, "py-1.5")}
            />
            {error && (
              <p role="alert" className="mt-1 text-xs text-error">
                {error}
              </p>
            )}
          </div>
        ) : (
          <span className="font-medium">{category.name}</span>
        )}
      </td>
      <td className="px-4 py-3 align-middle whitespace-nowrap text-base-content/70">
        {category.productCount} sản phẩm đang bán
      </td>
      <td className="px-4 py-3 align-middle">
        <Pill cfg={getProductStatus(category.isActive)} />
      </td>
      <td className="px-4 py-3 align-middle">
        <div className="flex items-center gap-1">
          {editing ? (
            <>
              <button type="button" title="Lưu" aria-label="Lưu" className={actionBtn} disabled={update.isPending} onClick={save}>
                <Check size={16} />
              </button>
              <button type="button" title="Huỷ" aria-label="Huỷ" className={actionBtn} disabled={update.isPending} onClick={() => setEditing(false)}>
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <button type="button" title="Đổi tên" aria-label="Đổi tên" className={actionBtn} onClick={startEdit}>
                <Pencil size={16} />
              </button>
              <button
                type="button"
                title={category.isActive ? "Ẩn danh mục" : "Mở lại danh mục"}
                aria-label={category.isActive ? "Ẩn danh mục" : "Mở lại danh mục"}
                className={actionBtn}
                disabled={update.isPending}
                onClick={toggle}
              >
                {category.isActive ? <PowerOff size={16} /> : <Power size={16} />}
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

// Trang con /admin/products/categories: thêm, đổi tên, ẩn/mở danh mục ngay trên một trang.
export default function ProductCategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch } = useAdminProductCategories();

  return (
    <>
      <Link
        to="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Danh sách sản phẩm
      </Link>

      <AdminPageHeader
        title="Danh mục sản phẩm"
        description="Nhóm sản phẩm hiện ở bộ lọc cửa hàng. Danh mục đã ẩn vẫn giữ nguyên các sản phẩm cũ."
      />

      <div className="space-y-6">
        <AdminCard title="Thêm danh mục">
          <AddCategoryForm />
        </AdminCard>

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">Không tải được danh mục.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-box border border-base-content/10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-base-200 text-xs text-base-content/60 uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Tên danh mục</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Sản phẩm</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-content/10">
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={4} className="px-4 py-3">
                          <div className="h-8 animate-pulse rounded bg-base-200" />
                        </td>
                      </tr>
                    ))
                  ) : categories.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-16 text-center text-base-content/50">
                        Chưa có danh mục nào
                      </td>
                    </tr>
                  ) : (
                    categories.map((c) => <CategoryRow key={c.id} category={c} />)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
