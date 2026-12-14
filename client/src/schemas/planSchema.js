import { z } from "zod";

// Ô số đăng ký với { valueAsNumber: true }: ô trống cho NaN nên báo lỗi "Vui lòng nhập ...".
const requiredNumber = (what) => z.number({ error: `Vui lòng nhập ${what}` });

// Giới hạn khớp DataAnnotations ở backend (CreateMembershipPlanRequestDto).
export const planSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên gói").max(100, "Tên gói tối đa 100 ký tự"),
  description: z.string().trim().max(1000, "Mô tả tối đa 1000 ký tự"),
  price: requiredNumber("giá gói")
    .min(0, "Giá không được âm")
    .max(1_000_000_000, "Giá quá lớn"),
  durationDays: requiredNumber("thời hạn")
    .int("Thời hạn phải là số nguyên")
    .min(1, "Thời hạn tối thiểu 1 ngày")
    .max(3650, "Thời hạn tối đa 3650 ngày"),
  ptSessionCount: requiredNumber("số buổi PT")
    .int("Số buổi phải là số nguyên")
    .min(0, "Số buổi không được âm")
    .max(1000, "Tối đa 1000 buổi"),
  features: z.array(z.string()).max(12, "Tối đa 12 quyền lợi"),
  isFeatured: z.boolean(),
});
