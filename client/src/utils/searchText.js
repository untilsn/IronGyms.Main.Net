// Bỏ dấu tiếng Việt + chữ thường để tìm "ca nhan" ra "Cá nhân", "dong" ra "Đồng".
export const foldVietnamese = (text = "") =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
