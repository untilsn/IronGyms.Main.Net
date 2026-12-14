import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, ImageIcon, Package, Wallet } from "lucide-react";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import NativeSelect from "@/components/ui/NativeSelect";
import Switch from "@/components/ui/Switch";
import Textarea from "@/components/ui/Textarea";
import { productSchema } from "@/schemas/productSchema";
import { formatCurrency } from "@/utils/formatCurrency";
import { LOW_STOCK_THRESHOLD } from "@/utils/productStatus";

import ProductImageUpload from "./ProductImageUpload";

const toForm = (product) => ({
  name: product?.name ?? "",
  categoryId: product?.categoryId ?? "",
  description: product?.description ?? "",
  // Tạo mới để trống, tránh hiện sẵn số 0 khiến admin quên nhập.
  price: product?.price ?? "",
  stockQuantity: product?.stockQuantity ?? "",
  isActive: product?.isActive ?? true,
});

// Backend nhận multipart/form-data. Ảnh chỉ gửi khi chọn file mới: không gửi thì giữ ảnh cũ.
function toFormData(values, imageFile) {
  const data = new FormData();
  data.append("categoryId", values.categoryId);
  data.append("name", values.name);
  if (values.description) data.append("description", values.description);
  data.append("price", String(Math.round(values.price)));
  data.append("stockQuantity", String(values.stockQuantity));
  data.append("isActive", String(values.isActive));
  if (imageFile) data.append("image", imageFile);
  return data;
}

// Dùng chung cho trang Thêm sản phẩm và Chỉnh sửa sản phẩm.
// Thanh nút Huỷ/Lưu dính đáy màn hình nên form dài vẫn bấm Lưu được mà không phải cuộn.
export default function ProductForm({
  product,
  categories = [],
  submitLabel,
  submitting,
  cancelTo,
  cancelState,
  onSubmit,
}) {
  const categoryId = useId();
  const [imageFile, setImageFile] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: toForm(product),
  });

  const isActive = useWatch({ control, name: "isActive" });
  const price = useWatch({ control, name: "price" });
  const description = useWatch({ control, name: "description" });

  // Chỉ cho chọn danh mục đang bán; riêng danh mục hiện tại của sản phẩm luôn có mặt để không bị mất giá trị.
  const options = categories.filter(
    (c) => c.isActive || c.id === product?.categoryId,
  );
  const noCategory = categories.length > 0 && !categories.some((c) => c.isActive);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => onSubmit(toFormData(values, imageFile)))}
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <AdminCard title="Thông tin cơ bản" icon={Package}>
            <div className="space-y-5">
              <FormField
                label="Tên sản phẩm"
                register={register("name")}
                error={errors.name?.message}
                placeholder="VD: Whey Protein 100% - 2kg"
                maxLength={200}
              />

              <div>
                <label
                  htmlFor={categoryId}
                  className="mb-1.5 block text-sm text-base-content/80"
                >
                  Danh mục
                </label>
                <NativeSelect
                  id={categoryId}
                  className="flex w-full"
                  error={Boolean(errors.categoryId)}
                  {...register("categoryId")}
                >
                  <option value="">Chọn danh mục</option>
                  {options.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.isActive ? "" : " (đã ẩn)"}
                    </option>
                  ))}
                </NativeSelect>
                {errors.categoryId && (
                  <p role="alert" className="mt-1 text-xs text-error">
                    {errors.categoryId.message}
                  </p>
                )}
                {noCategory && (
                  <p className="mt-1.5 text-xs text-warning">
                    Chưa có danh mục nào đang bán.{" "}
                    <Link to="/admin/product-categories" className="underline">
                      Quản lý danh mục
                    </Link>
                  </p>
                )}
              </div>

              <div>
                <Textarea
                  label="Mô tả"
                  rows={8}
                  maxLength={3000}
                  register={register("description")}
                  error={errors.description?.message}
                  placeholder="Giới thiệu công dụng, thành phần, cách dùng, bảo hành..."
                />
                <p className="mt-1 text-right text-xs text-base-content/40">
                  {description?.length ?? 0}/3000
                </p>
              </div>
            </div>
          </AdminCard>

          <AdminCard title="Giá & kho hàng" icon={Wallet}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <FormField
                  label="Giá bán (VNĐ)"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1000}
                  register={register("price", { valueAsNumber: true })}
                  error={errors.price?.message}
                />
                {Number.isFinite(price) && price > 0 && (
                  <p className="mt-1 text-xs font-medium text-primary">
                    = {formatCurrency(price)}
                  </p>
                )}
              </div>

              <FormField
                label="Số lượng tồn kho"
                type="number"
                inputMode="numeric"
                min={0}
                register={register("stockQuantity", { valueAsNumber: true })}
                error={errors.stockQuantity?.message}
              />
            </div>
            <p className="mt-4 text-xs text-base-content/40">
              Còn từ 1 đến {LOW_STOCK_THRESHOLD} sản phẩm thì hệ thống báo &quot;Sắp hết&quot;;
              về 0 thì khách không đặt mua được. Đổi giá chỉ áp dụng cho đơn mới, đơn cũ giữ
              nguyên giá lúc mua.
            </p>
          </AdminCard>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <AdminCard title="Ảnh sản phẩm" icon={ImageIcon}>
            <ProductImageUpload
              file={imageFile}
              currentUrl={product?.imageUrl}
              onChange={setImageFile}
            />
          </AdminCard>

          <AdminCard title="Hiển thị" icon={Eye}>
            <Switch
              label={isActive ? "Đang mở bán" : "Đang ẩn"}
              checked={isActive}
              onChange={(next) => setValue("isActive", next, { shouldDirty: true })}
            />
            <p className="mt-3 text-xs text-base-content/40">
              {isActive
                ? "Sản phẩm hiện ở cửa hàng và khách có thể đặt mua."
                : "Sản phẩm ẩn khỏi cửa hàng. Đơn hàng cũ vẫn giữ nguyên thông tin."}
            </p>
          </AdminCard>
        </div>
      </div>

      {/* Dính đáy vùng nội dung; nền mờ để chữ phía dưới không lẫn vào nút */}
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
