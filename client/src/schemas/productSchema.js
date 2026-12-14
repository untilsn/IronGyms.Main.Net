import { z } from "zod";

// Ô số đăng ký với { valueAsNumber: true }: ô trống cho NaN nên báo lỗi "Vui lòng nhập ...".
const requiredNumber = (what) => z.number({ error: `Vui lòng nhập ${what}` });

// Giới hạn khớp DataAnnotations ở backend (CreateProductRequestDto).
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên sản phẩm")
    .max(200, "Tên sản phẩm tối đa 200 ký tự"),
  categoryId: z.string().min(1, "Vui lòng chọn danh mục"),
  description: z.string().trim().max(3000, "Mô tả tối đa 3000 ký tự"),
  price: requiredNumber("giá bán")
    .min(0, "Giá không được âm")
    .max(1_000_000_000, "Giá quá lớn"),
  stockQuantity: requiredNumber("số lượng tồn kho")
    .int("Số lượng phải là số nguyên")
    .min(0, "Số lượng không được âm")
    .max(1_000_000, "Số lượng quá lớn"),
  isActive: z.boolean(),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên danh mục")
    .max(100, "Tên danh mục tối đa 100 ký tự"),
});

// Form sửa danh mục có thêm công tắc hiển thị (form thêm chỉ cần tên).
export const categoryFormSchema = categorySchema.extend({ isActive: z.boolean() });

// Khớp CloudinaryService.ValidateFile ở backend.
export const PRODUCT_IMAGE = {
  types: ["image/jpeg", "image/png", "image/webp"],
  maxBytes: 5 * 1024 * 1024,
};
