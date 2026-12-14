// Ô tuỳ chọn để trống thì gửi null, tránh lưu chuỗi rỗng vào DB.
export const emptyToNull = (value) => (value?.trim() ? value.trim() : null);
