import { z } from "zod";

const phoneRegex = /^(0|\+84)\d{9}$/;
const fullName = z.string().trim().min(1, "Vui lòng nhập họ tên").max(100);

export const memberCreateSchema = z.object({
  fullName,
  email: z.email("Email không hợp lệ"),
  phoneNumber: z.string().regex(phoneRegex, "Số điện thoại không hợp lệ"),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
});

// Sửa hồ sơ hội viên (trang chi tiết). Không cho đổi email/mật khẩu ở đây.
// Các ô tuỳ chọn để chuỗi rỗng; khi gửi lên đổi thành null (xem toPayload trong MemberProfileCard).
export const memberUpdateSchema = z.object({
  fullName,
  phoneNumber: z
    .string()
    .trim()
    .refine((v) => v === "" || phoneRegex.test(v), "Số điện thoại không hợp lệ"),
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
});
