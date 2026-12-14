import clsx from "clsx";
import { twMerge } from "tailwind-merge";

// twMerge loại bỏ class Tailwind trùng nhóm (vd "rounded-lg" bị "rounded-none"
// ghi đè đúng theo thứ tự viết trong code, không phụ thuộc CSS sinh ra trước/sau).
export function cn(...inputs) {
  return twMerge(clsx(...inputs));
}
