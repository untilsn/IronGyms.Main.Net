import { zodResolver } from "@hookform/resolvers/zod";
import { Award, Info, KeyRound, UserRound } from "lucide-react";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import AdminCard from "@/components/admin/AdminCard";
import AdminInfoItem from "@/components/admin/AdminInfoItem";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import NativeSelect from "@/components/ui/NativeSelect";
import PasswordToggleButton from "@/components/ui/PasswordToggleButton";
import Textarea from "@/components/ui/Textarea";
import VnAddressSelect from "@/components/ui/VnAddressSelect";
import {
  trainerCreateSchema,
  trainerUpdateSchema,
} from "@/schemas/trainerSchema";
import { emptyToNull } from "@/utils/formValue";
import { GENDER_OPTIONS } from "@/utils/memberStatus";

import TrainerPreviewCard from "./TrainerPreviewCard";

const BIO_MAX = 2000;

const toForm = (t) => ({
  fullName: t?.fullName ?? "",
  email: "",
  password: "",
  phoneNumber: t?.phoneNumber ?? "",
  gender: t?.gender ?? "",
  dateOfBirth: t?.dateOfBirth ?? "",
  addressLine: t?.addressLine ?? "",
  ward: t?.ward ?? "",
  province: t?.province ?? "",
  specialization: t?.specialization ?? "",
  bio: t?.bio ?? "",
});

// Tạo mới: backend nhận email, mật khẩu tạm, họ tên, số điện thoại, chuyên môn, giới thiệu.
// Địa chỉ, ngày sinh, giới tính để PT tự điền hoặc admin bổ sung ở trang chỉnh sửa.
const toCreatePayload = (v) => ({
  fullName: v.fullName,
  email: v.email.trim(),
  password: v.password,
  phoneNumber: emptyToNull(v.phoneNumber),
  specialization: emptyToNull(v.specialization),
  bio: emptyToNull(v.bio),
});

const toUpdatePayload = (v) => ({
  fullName: v.fullName,
  phoneNumber: emptyToNull(v.phoneNumber),
  gender: v.gender || null,
  dateOfBirth: v.dateOfBirth || null,
  addressLine: emptyToNull(v.addressLine),
  ward: emptyToNull(v.ward),
  province: emptyToNull(v.province),
  specialization: emptyToNull(v.specialization),
  bio: emptyToNull(v.bio),
});

const NOTES = {
  create: [
    "PT đăng nhập bằng email và mật khẩu tạm này, nên đổi mật khẩu ở lần đăng nhập đầu tiên.",
    "PT tự đặt giờ rảnh ở mục Giờ rảnh trong khu tài khoản. Chưa đặt thì hội viên chưa đặt lịch được.",
    "Ảnh đại diện do PT tự cập nhật ở trang hồ sơ cá nhân.",
  ],
  edit: [
    "Email là tên đăng nhập nên không sửa ở đây.",
    "Chuyên môn và giới thiệu hiện công khai cho hội viên khi họ chọn PT.",
    "Khoá hoặc mở khoá tài khoản ở trang chi tiết.",
  ],
};

// Dùng chung cho trang Thêm huấn luyện viên và Chỉnh sửa huấn luyện viên.
// Có `trainer` -> chế độ sửa. Thanh nút Huỷ/Lưu dính đáy vùng nội dung nên form dài vẫn bấm Lưu được.
export default function TrainerForm({
  trainer,
  submitLabel,
  submitting,
  cancelTo,
  cancelState,
  onSubmit,
}) {
  const isEdit = Boolean(trainer);
  const genderId = useId();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm({
    resolver: zodResolver(isEdit ? trainerUpdateSchema : trainerCreateSchema),
    defaultValues: toForm(trainer),
  });

  const fullName = useWatch({ control, name: "fullName" });
  const specialization = useWatch({ control, name: "specialization" });
  const bio = useWatch({ control, name: "bio" });
  const province = useWatch({ control, name: "province" });
  const ward = useWatch({ control, name: "ward" });

  const handleAddressChange = ({ province, ward }) => {
    // Chỉ validate ngay sau lần bấm lưu đầu tiên, tránh báo lỗi lúc mới đổi tỉnh (phường/xã bị xoá trống).
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    setValue("province", province, options);
    setValue("ward", ward, options);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        onSubmit(isEdit ? toUpdatePayload(values) : toCreatePayload(values)),
      )}
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <AdminCard title="Tài khoản đăng nhập" icon={KeyRound}>
            {isEdit ? (
              <dl>
                <AdminInfoItem
                  label="Email"
                  hint="Email là tên đăng nhập nên không sửa ở đây."
                >
                  {trainer.email}
                </AdminInfoItem>
              </dl>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  label="Email"
                  type="email"
                  register={register("email")}
                  error={errors.email?.message}
                  placeholder="pt@irongyms.vn"
                  autoComplete="off"
                />
                <FormField
                  label="Mật khẩu tạm"
                  type={showPassword ? "text" : "password"}
                  register={register("password")}
                  error={errors.password?.message}
                  placeholder="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                >
                  <PasswordToggleButton
                    visible={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                  />
                </FormField>
              </div>
            )}
          </AdminCard>

          <AdminCard title="Thông tin cá nhân" icon={UserRound}>
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  label="Họ và tên"
                  register={register("fullName")}
                  error={errors.fullName?.message}
                  maxLength={100}
                />
                <FormField
                  label="Số điện thoại"
                  register={register("phoneNumber")}
                  error={errors.phoneNumber?.message}
                  inputMode="tel"
                  placeholder="0901234567"
                />

                {isEdit && (
                  <>
                    <div>
                      <label
                        htmlFor={genderId}
                        className="mb-1.5 block text-sm text-base-content/80"
                      >
                        Giới tính
                      </label>
                      <NativeSelect
                        id={genderId}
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
                  </>
                )}
              </div>

              {isEdit && (
                <>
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
                </>
              )}
            </div>
          </AdminCard>

          <AdminCard title="Chuyên môn & giới thiệu" icon={Award}>
            <div className="space-y-5">
              <div>
                <FormField
                  label="Chuyên môn"
                  register={register("specialization")}
                  error={errors.specialization?.message}
                  placeholder="VD: Yoga, Gym cơ bản, Giảm cân"
                  maxLength={200}
                />
                <p className="mt-1 text-xs text-base-content/40">
                  Ngăn cách bằng dấu phẩy, mỗi mục sẽ hiện thành một nhãn.
                </p>
              </div>

              <div>
                <Textarea
                  label="Giới thiệu"
                  rows={7}
                  maxLength={BIO_MAX}
                  register={register("bio")}
                  error={errors.bio?.message}
                  placeholder="Kinh nghiệm, chứng chỉ, phong cách huấn luyện..."
                />
                <p className="mt-1 text-right text-xs text-base-content/40">
                  {bio?.length ?? 0}/{BIO_MAX}
                </p>
              </div>
            </div>
          </AdminCard>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <TrainerPreviewCard
            fullName={fullName}
            specialization={specialization}
            bio={bio}
            avatarUrl={trainer?.avatarUrl}
          />

          <AdminCard title="Lưu ý" icon={Info}>
            <ul className="space-y-3 text-sm text-base-content/65">
              {NOTES[isEdit ? "edit" : "create"].map((text) => (
                <li key={text} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1 shrink-0 rounded-full bg-primary"
                  />
                  {text}
                </li>
              ))}
            </ul>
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
