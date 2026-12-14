import { z } from "zod";

// Giới hạn khớp DataAnnotations ở backend (CreateTrainerRequestDto, UpdateAdminTrainerRequestDto).
const phoneRegex = /^(0|\+84)\d{9}$/;

const fullName = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập họ tên")
  .max(100, "Họ tên tối đa 100 ký tự");

// Các ô tuỳ chọn để chuỗi rỗng; khi gửi lên đổi thành null (xem toPayload trong TrainerForm).
const phoneNumber = z
  .string()
  .trim()
  .refine((v) => v === "" || phoneRegex.test(v), "Số điện thoại không hợp lệ");

const specialization = z
  .string()
  .trim()
  .max(200, "Chuyên môn tối đa 200 ký tự");

const bio = z.string().trim().max(2000, "Giới thiệu tối đa 2000 ký tự");

export const trainerCreateSchema = z.object({
  fullName,
  email: z.email("Email không hợp lệ"),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
  phoneNumber,
  specialization,
  bio,
});

// Sửa hồ sơ PT. Không cho đổi email (là tên đăng nhập) và mật khẩu (PT tự đổi).
export const trainerUpdateSchema = z.object({
  fullName,
  phoneNumber,
  gender: z.enum(["", "Male", "Female", "Other"]),
  dateOfBirth: z.string().refine(
    // Input date trả "yyyy-MM-dd" nên so sánh chuỗi là so sánh ngày.
    (v) =>
      v === "" ||
      (v >= "1900-01-01" && v <= new Date().toISOString().slice(0, 10)),
    "Ngày sinh không hợp lệ",
  ),
  addressLine: z.string().trim().max(200, "Địa chỉ tối đa 200 ký tự"),
  ward: z.string(),
  province: z.string(),
  specialization,
  bio,
});
