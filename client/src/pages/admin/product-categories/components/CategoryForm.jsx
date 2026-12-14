import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Tags } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AdminCard from "@/components/admin/AdminCard";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Switch from "@/components/ui/Switch";
import { categoryFormSchema } from "@/schemas/productSchema";

// Dùng chung cho trang Thêm và Sửa danh mục. Trang Thêm không có công tắc hiển thị
// (backend luôn tạo danh mục ở trạng thái đang bán).
export default function CategoryForm({
  category,
  showStatus = false,
  submitLabel,
  submitting,
  cancelTo,
  cancelState,
  onSubmit,
}) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? "",
      isActive: category?.isActive ?? true,
    },
  });
  const isActive = useWatch({ control, name: "isActive" });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <AdminCard title="Thông tin danh mục" icon={Tags}>
          <FormField
            label="Tên danh mục"
            register={register("name")}
            error={errors.name?.message}
            placeholder="VD: Thực phẩm bổ sung"
            maxLength={100}
          />
        </AdminCard>

        {showStatus && (
          <AdminCard title="Hiển thị" icon={Eye}>
            <Switch
              label={isActive ? "Đang hiển thị" : "Đang ẩn"}
              checked={isActive}
              onChange={(next) => setValue("isActive", next, { shouldDirty: true })}
            />
            <p className="mt-3 text-xs text-base-content/40">
              Danh mục ẩn sẽ không hiện ở bộ lọc cửa hàng. Chỉ ẩn được khi không còn sản
              phẩm đang bán thuộc danh mục này.
            </p>
          </AdminCard>
        )}
      </div>

      <div className="sticky bottom-0 z-10 mt-6 flex justify-end gap-2 border-t border-base-content/10 bg-base-100/90 py-4 backdrop-blur">
        <Button
          variant="outline"
          size="sm"
          fullWidth={false}
          to={cancelTo}
          state={cancelState}
          className={submitting ? "pointer-events-none opacity-60" : undefined}
        >
          Huỷ
        </Button>
        <Button type="submit" size="sm" fullWidth={false} loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
