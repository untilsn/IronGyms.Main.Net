import { Images } from "@/assets/images";

// Dữ liệu mock - chưa có API server. Ảnh tạm dùng lại asset sẵn có
// (sample-trainer-1..3, sample-program-1..3) - thay bằng ảnh sản phẩm thật khi có.
export const categories = [
  { id: "all", label: "Tất cả", count: 9 },
  { id: "clothing", label: "Trang phục", count: 4 },
  { id: "accessories", label: "Phụ kiện", count: 2 },
  { id: "supplements", label: "Thực phẩm bổ sung", count: 2 },
  { id: "equipment", label: "Dụng cụ tập", count: 1 },
];

// Giá trị phải khớp chính xác chuỗi backend switch-case trong ProductService.GetAllAsync
// (price_asc, price_desc, newest, oldest, popular) - sai 1 ký tự sẽ rơi vào nhánh default.
export const sortOptions = [
  { label: "Mới nhất", value: "newest" },
  { label: "Cũ nhất", value: "oldest" },
  { label: "Bán chạy", value: "popular" },
  { label: "Giá: thấp đến cao", value: "price_asc" },
  { label: "Giá: cao đến thấp", value: "price_desc" },
];

export const products = [
  {
    id: "training-legging",
    slug: "training-legging",
    name: "Training Legging",
    price: 249000,
    oldPrice: 488000,
    rating: 3.5,
    reviewCount: 12,
    category: "clothing",
    image: Images.sampleTrainer1,
    gallery: [Images.sampleTrainer1, Images.sampleTrainer2, Images.sampleTrainer3],
    badge: "sale",
    shortDescription:
      "Legging co giãn 4 chiều, thấm hút mồ hôi tốt, phù hợp mọi buổi tập.",
    description:
      "Training Legging được thiết kế từ vải co giãn 4 chiều cao cấp, ôm dáng nhưng vẫn thoải mái vận động. Đường may phẳng chống cọ xát, phù hợp cho cả tập gym, yoga lẫn chạy bộ.",
  },
  {
    id: "black-jacket",
    slug: "black-jacket",
    name: "Black Jacket",
    price: 689000,
    oldPrice: 899000,
    rating: 4.5,
    reviewCount: 8,
    category: "clothing",
    image: Images.sampleTrainer2,
    gallery: [Images.sampleTrainer2, Images.sampleTrainer1],
    badge: "sale",
    shortDescription: "Áo khoác gym giữ ấm nhẹ, form slim-fit hiện đại.",
    description:
      "Chất liệu polyester pha spandex nhẹ, cản gió tốt, phù hợp mặc khởi động trước buổi tập hoặc mặc thường ngày.",
  },
  {
    id: "gray-t-shirt",
    slug: "gray-t-shirt",
    name: "Gray T-shirt",
    price: 419000,
    rating: 5,
    reviewCount: 15,
    category: "clothing",
    image: Images.sampleTrainer3,
    gallery: [Images.sampleTrainer3],
    badge: "new",
    shortDescription: "Áo thun cotton 100%, form regular, thoáng khí.",
    description:
      "Áo thun basic chất liệu cotton 100%, dễ phối đồ, phù hợp mặc tập lẫn đi chơi.",
  },
  {
    id: "home-gym",
    slug: "home-gym",
    name: "Home Gym",
    price: 399000,
    rating: 4,
    reviewCount: 6,
    category: "equipment",
    image: Images.sampleProgram1,
    gallery: [Images.sampleProgram1],
    badge: "new",
    shortDescription: "Bộ dụng cụ tập tại nhà nhỏ gọn, đủ bài tập cơ bản.",
    description:
      "Bao gồm dây kháng lực, tay cầm push-up và thảm tập — đủ cho một buổi tập toàn thân tại nhà.",
  },
  {
    id: "protein-100",
    slug: "protein-100",
    name: "Protein 100%",
    price: 90000,
    rating: 4.5,
    reviewCount: 20,
    category: "supplements",
    image: Images.sampleProgram2,
    gallery: [Images.sampleProgram2],
    shortDescription: "Whey protein nguyên chất, hỗ trợ phục hồi cơ sau tập.",
    description:
      "Whey protein cô lập, hàm lượng đạm cao, ít đường, hỗ trợ phục hồi và phát triển cơ bắp.",
  },
  {
    id: "protein-100-green",
    slug: "protein-100-green",
    name: "Protein 100% Green",
    price: 85000,
    rating: 5,
    reviewCount: 9,
    category: "supplements",
    image: Images.sampleProgram3,
    gallery: [Images.sampleProgram3],
    shortDescription: "Phiên bản thuần chay, không lactose.",
    description:
      "Đạm thực vật từ đậu Hà Lan và gạo lứt, phù hợp người ăn chay hoặc không dung nạp lactose.",
  },
  {
    id: "accessories",
    slug: "accessories",
    name: "Accessories",
    price: 479000,
    rating: 3,
    reviewCount: 4,
    category: "accessories",
    image: Images.sampleTrainer1,
    gallery: [Images.sampleTrainer1],
    shortDescription: "Bộ phụ kiện tập luyện: găng tay, dây đai cổ tay.",
    description:
      "Bộ 3 món: găng tay chống trơn, dây đai cổ tay và khăn thể thao — đủ dùng cho mọi buổi tập nặng.",
  },
  {
    id: "basketball",
    slug: "basketball",
    name: "Basketball",
    price: 129000,
    rating: 4,
    reviewCount: 3,
    category: "accessories",
    image: Images.sampleTrainer2,
    gallery: [Images.sampleTrainer2],
    shortDescription: "Bóng rổ size 7 tiêu chuẩn thi đấu.",
    description:
      "Bề mặt da PU chống trượt, bám tay tốt, phù hợp cả sân trong nhà và ngoài trời.",
  },
  {
    id: "black-sweatshirt",
    slug: "black-sweatshirt",
    name: "Black Sweatshirt",
    price: 399000,
    oldPrice: 599000,
    rating: 4,
    reviewCount: 7,
    category: "clothing",
    image: Images.sampleTrainer3,
    gallery: [Images.sampleTrainer3],
    badge: "sale",
    shortDescription: "Áo nỉ giữ ấm, chất liệu cotton pha.",
    description:
      "Áo nỉ dày dặn, giữ ấm tốt, phù hợp mặc khởi động mùa lạnh hoặc mặc thường ngày.",
  },
];
