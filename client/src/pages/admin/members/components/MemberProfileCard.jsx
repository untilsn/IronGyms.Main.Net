import { zodResolver } from "@hookform/resolvers/zod";
import { UserRound } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import AdminCard from "@/components/admin/AdminCard";
import FormField from "@/components/ui/FormField";
import NativeSelect from "@/components/ui/NativeSelect";
import VnAddressSelect from "@/components/ui/VnAddressSelect";
import { memberUpdateSchema } from "@/schemas/memberSchema";
import { formatDate } from "@/utils/formatDateTime";
import { GENDER_LABEL, GENDER_OPTIONS } from "@/utils/memberStatus";

const toForm = (m) => ({
  fullName: m.fullName ?? "",
  phoneNumber: m.phoneNumber ?? "",
  gender: m.gender ?? "",
  dateOfBirth: m.dateOfBirth ?? "",
  addressLine: m.addressLine ?? "",
  ward: m.ward ?? "",
  province: m.province ?? "",
});

// Ô tuỳ chọn để trống thì gửi null, tránh lưu chuỗi rỗng vào DB.
const emptyToNull = (v) => (v?.trim() ? v.trim() : null);

const toPayload = (v) => ({
  fullName: v.fullName,
  phoneNumber: emptyToNull(v.phoneNumber),
  gender: v.gender || null,
  dateOfBirth: v.dateOfBirth || null,
  addressLine: emptyToNull(v.addressLine),
  ward: emptyToNull(v.ward),
  province: emptyToNull(v.province),
});

function Info({ label, children, hint, className }) {
  return (
    <div className={className}>
      <dt className="text-xs text-base-content/50">{label}</dt>
      <dd className="mt-1 text-sm font-medium break-words">
        {children || "—"}
      </dd>
      {hint && <p className="mt-1 text-xs text-base-content/40">{hint}</p>}
    </div>
  );
}

// Chế độ xem: chỉ hiển thị. Chế độ sửa: form, nút Lưu/Huỷ nằm ở thanh công cụ của trang
// (nối với form này qua thuộc tính form={formId}).
// Cha đổi `key` mỗi lần vào/ra chế độ sửa nên form luôn bắt đầu từ dữ liệu mới nhất trên server.
export default function MemberProfileCard({
  member,
  editing,
  formId,
  onSubmit,
}) {
  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm({
    resolver: zodResolver(memberUpdateSchema),
    defaultValues: toForm(member),
  });
  const province = useWatch({ control, name: "province" });
  const ward = useWatch({ control, name: "ward" });

  const handleAddressChange = ({ province, ward }) => {
    // Chỉ validate ngay sau lần bấm lưu đầu tiên, tránh báo lỗi lúc mới đổi tỉnh (phường/xã bị xoá trống).
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    setValue("province", province, options);
    setValue("ward", ward, options);
  };

  if (!editing) {
    const address = [
      member.addressLine,
      member.ward,
      member.district,
      member.province,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <AdminCard title="Thông tin cá nhân" icon={UserRound}>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Info label="Họ và tên">{member.fullName}</Info>
          <Info label="Email">{member.email}</Info>
          <Info label="Số điện thoại">{member.phoneNumber}</Info>
          <Info label="Giới tính">{GENDER_LABEL[member.gender]}</Info>
          <Info label="Ngày sinh">{formatDate(member.dateOfBirth)}</Info>
          <Info label="Địa chỉ" className="sm:col-span-2">
            {address}
          </Info>
        </dl>
      </AdminCard>
    );
  }

  return (
    <AdminCard title="Chỉnh sửa thông tin" icon={UserRound}>
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
        className="space-y-5"
      >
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

          <Info
            label="Email"
            hint="Email là tên đăng nhập nên không sửa ở đây."
          >
            {member.email}
          </Info>

          <div>
            <label
              htmlFor="member-gender"
              className="mb-1.5 block text-sm text-base-content/80"
            >
              Giới tính
            </label>
            <NativeSelect
              id="member-gender"
              className="flex"
              selectClassName="w-full"
              {...register("gender")}
            >
              <option value="">Chưa chọn</option>
              {GENDER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </NativeSelect>
          </div>

          <FormField
            label="Ngày sinh"
            type="date"
            register={register("dateOfBirth")}
            error={errors.dateOfBirth?.message}
          />
        </div>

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
      </form>
    </AdminCard>
  );
}
