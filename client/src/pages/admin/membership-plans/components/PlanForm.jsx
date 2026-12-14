import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import FeatureListInput from "@/components/ui/FeatureListInput";
import FormField from "@/components/ui/FormField";
import Switch from "@/components/ui/Switch";
import Textarea from "@/components/ui/Textarea";
import { planSchema } from "@/schemas/planSchema";
import { durationLabel } from "@/utils/planPricing";

const toForm = (plan) => ({
  name: plan?.name ?? "",
  description: plan?.description ?? "",
  // Tạo mới để trống (""), tránh hiện sẵn số 0 khiến admin quên nhập.
  price: plan?.price ?? "",
  durationDays: plan?.durationDays ?? "",
  ptSessionCount: plan?.ptSessionCount ?? 0,
  features: plan?.features ?? [],
  isFeatured: plan?.isFeatured ?? false,
});

const toPayload = (v) => ({
  name: v.name,
  description: v.description || null,
  price: v.price,
  durationDays: v.durationDays,
  ptSessionCount: v.ptSessionCount,
  features: v.features,
  isFeatured: v.isFeatured,
});

// Dùng chung cho Thêm gói (drawer) và Chỉnh sửa gói (trang chi tiết).
// Nút Lưu nằm ngoài, nối với form này qua thuộc tính form={formId}.
export default function PlanForm({ formId, plan, onSubmit }) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(planSchema),
    defaultValues: toForm(plan),
  });

  const features = useWatch({ control, name: "features" });
  const isFeatured = useWatch({ control, name: "isFeatured" });
  const days = useWatch({ control, name: "durationDays" });
  const hasDays = Number.isInteger(days) && days > 0;

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
      className="space-y-5"
    >
      <FormField
        label="Tên gói"
        register={register("name")}
        error={errors.name?.message}
        placeholder="VD: Premium 3 tháng"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          label="Giá gói (VNĐ)"
          type="number"
          inputMode="numeric"
          min={0}
          step={1000}
          register={register("price", { valueAsNumber: true })}
          error={errors.price?.message}
        />
        <FormField
          label={hasDays ? `Thời hạn (ngày) · ${durationLabel(days)}` : "Thời hạn (ngày)"}
          type="number"
          inputMode="numeric"
          min={1}
          register={register("durationDays", { valueAsNumber: true })}
          error={errors.durationDays?.message}
        />
        <FormField
          label="Buổi PT kèm"
          type="number"
          inputMode="numeric"
          min={0}
          register={register("ptSessionCount", { valueAsNumber: true })}
          error={errors.ptSessionCount?.message}
        />
      </div>
      <p className="-mt-2 text-xs text-base-content/40">
        Số buổi PT lớn hơn 0 thì gói được tính là gói có PT. Thay đổi giá, thời hạn
        hay buổi PT chỉ áp dụng cho người mua từ sau, gói hội viên đã mua giữ nguyên.
      </p>

      <Textarea
        label="Mô tả"
        rows={3}
        maxLength={1000}
        register={register("description")}
        error={errors.description?.message}
        placeholder="Giới thiệu ngắn về gói tập"
      />

      <FeatureListInput
        value={features}
        onChange={(next) =>
          setValue("features", next, { shouldDirty: true, shouldValidate: true })
        }
      />
      {errors.features?.message && (
        <p role="alert" className="-mt-3 text-xs text-error">
          {errors.features.message}
        </p>
      )}

      <div className="rounded-field border border-base-content/10 p-4">
        <Switch
          label="Gói đề xuất"
          checked={isFeatured}
          onChange={(next) => setValue("isFeatured", next, { shouldDirty: true })}
        />
        <p className="mt-2 text-xs text-base-content/40">
          Hiện nhãn &quot;Đề xuất&quot; ở trang Bảng giá. Chỉ một gói được đề xuất: bật
          ở gói này sẽ tự bỏ nhãn của gói khác.
        </p>
      </div>
    </form>
  );
}
