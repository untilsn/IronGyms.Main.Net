// Backend trả ImageUrl theo 2 kiểu: đường dẫn tương đối "/seed-images/..." (ảnh local
// trong wwwroot) hoặc URL tuyệt đối "https://res.cloudinary.com/..." (ảnh đã upload Cloudinary).
// Hàm này tự nhận diện và xử lý đúng cho cả 2 trường hợp, nên không cần sửa gì thêm
// khi sau này chuyển dần ảnh sang Cloudinary.
const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function getImageUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path; // đã là URL đầy đủ - dùng thẳng
  return `${API_ORIGIN}${path}`;
}
