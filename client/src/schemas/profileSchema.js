import { z } from "zod";

const phoneRegex = /^(0|\+84)\d{9}$/;

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ tên")
    .max(100, "Họ tên tối đa 100 ký tự"),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || phoneRegex.test(v),
      "Số điện thoại không hợp lệ",
    ),
  addressLine: z.string().trim().max(200, "Địa chỉ tối đa 200 ký tự"),
  ward: z.string(),
  province: z.string(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
    newPassword: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });
