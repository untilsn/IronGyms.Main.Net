import { z } from "zod";

const phoneRegex = /^(0|\+84)\d{9}$/;

const ADDRESS_FIELDS = [
  ["addressLine", "địa chỉ"],
  ["ward", "phường/xã"],
  ["district", "quận/huyện"],
  ["province", "tỉnh/thành phố"],
];

const DELIVERY_REQUIRED = [
  ["addressLine", "Vui lòng nhập số nhà, tên đường"],
  ["ward", "Vui lòng chọn phường/xã"],
  ["province", "Vui lòng chọn tỉnh/thành phố"],
];

export const checkoutSchema = z
  .object({
    recipientName: z.string().min(1, "Vui lòng nhập họ tên người nhận"),
    recipientPhone: z
      .string()
      .min(1, "Vui lòng nhập số điện thoại")
      .regex(phoneRegex, "Số điện thoại không hợp lệ"),
    fulfillmentMethod: z.enum(["Pickup", "Delivery"]),
    addressLine: z.string().optional(),
    ward: z.string().optional(),
    district: z.string().optional(),
    province: z.string().optional(),
    note: z.string().max(500, "Ghi chú tối đa 500 ký tự").optional(),
  })
  // Địa chỉ chỉ bắt buộc khi chọn giao tận nơi - lấy tại quầy không cần.
  .superRefine((data, ctx) => {
    if (data.fulfillmentMethod !== "Delivery") return;
    for (const [field, message] of DELIVERY_REQUIRED) {
      if (!data[field]?.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
      }
    }
  });
