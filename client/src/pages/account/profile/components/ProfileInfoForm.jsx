import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import VnAddressSelect from "@/components/ui/VnAddressSelect";
import { updateProfileSchema } from "@/schemas/profileSchema";
import { useUpdateProfile } from "@/hooks/useProfile";
import { notify } from "@/utils/toast";

const toFormValues = (p) => ({
  fullName: p.fullName ?? "",
  phoneNumber: p.phoneNumber ?? "",
  addressLine: p.addressLine ?? "",
  ward: p.ward ?? "",
  province: p.province ?? "",
});

// Chuỗi rỗng gửi lên thành null để DB không lưu "" ở các cột tuỳ chọn.
const emptyToNull = (v) => (v?.trim() ? v.trim() : null);

const cardTitle =
  "mb-5 font-display text-sm font-bold tracking-widest text-primary uppercase";

export default function ProfileInfoForm({ profile }) {
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitted },
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: toFormValues(profile),
  });

  const province = watch("province");
  const ward = watch("ward");

  const handleAddressChange = ({ province: p, ward: w }) => {
    // Chỉ validate ngay sau khi đã bấm lưu 1 lần, tránh báo lỗi phường/xã
    // lúc người dùng mới vừa đổi tỉnh (ward bị xoá trống).
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    setValue("province", p, options);
    setValue("ward", w, options);
  };

  const onSubmit = (values) => {
    updateProfile.mutate(
      {
        fullName: values.fullName,
        phoneNumber: emptyToNull(values.phoneNumber),
        addressLine: emptyToNull(values.addressLine),
        ward: emptyToNull(values.ward),
        province: emptyToNull(values.province),
      },
      {
        onSuccess: (res) => {
          notify.success(res?.message ?? "Đã cập nhật hồ sơ");
          reset(values); // lấy giá trị vừa lưu làm mốc mới, nút Lưu tắt lại
        },
        onError: (err) => notify.apiError(err, "Cập nhật thất bại"),
      },
    );
  };

  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div>
          <h2 className={cardTitle}>Thông tin cá nhân</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Họ và tên"
              register={register("fullName")}
              error={errors.fullName?.message}
            />
            <FormField
              label="Số điện thoại"
              register={register("phoneNumber")}
              error={errors.phoneNumber?.message}
              inputMode="tel"
              placeholder="0901234567"
            />
          </div>
        </div>

        <div>
          <h2 className={cardTitle}>Địa chỉ</h2>
          <div className="space-y-4">
            <FormField
              label="Số nhà, tên đường"
              register={register("addressLine")}
              error={errors.addressLine?.message}
              placeholder="VD: 77 Đường Công Nghiệp"
            />
            <VnAddressSelect
              province={province}
              ward={ward}
              onChange={handleAddressChange}
              errors={{
                province: errors.province?.message,
                ward: errors.ward?.message,
              }}
            />
          </div>
        </div>

        <Button
          type="submit"
          fullWidth={false}
          loading={updateProfile.isPending}
          disabled={!isDirty}
          className="rounded-lg px-8"
        >
          Lưu thay đổi
        </Button>
      </form>
    </section>
  );
}
