import { Images } from "@/assets/images";

export const programCategories = ["Tất cả", "Sức mạnh", "Cardio", "Linh hoạt"];

export const programs = [
  {
    id: "strength",
    category: "Sức mạnh",
    name: "Strength",
    tagline: "Sức Mạnh Nguyên Bản",
    description:
      "Căng thẳng cơ học có tính toán để tối đa hoá phì đại cơ và sức mạnh thô.",
    image: Images.program1,
    duration: "60 phút",
    level: "Trung cấp - Nâng cao",
  },
  {
    id: "metabolic",
    category: "Cardio",
    name: "Metabolic",
    tagline: "Đốt Cháy Giới Hạn",
    description: "Bài tập cường độ cao rèn luyện hệ tim mạch không thể phá vỡ.",
    image: Images.program2,
    duration: "45 phút",
    level: "Mọi cấp độ",
  },
  {
    id: "mobility",
    category: "Linh hoạt",
    name: "Mobility",
    tagline: "Tự Do Vận Động",
    description:
      "Giải phóng vận động và phục hồi có ý thức cho vận động viên hiện đại.",
    image: Images.program3,
    duration: "50 phút",
    level: "Mọi cấp độ",
  },
  // TODO: thay ảnh thật khi có — tạm dùng lại ảnh có sẵn trong project
  {
    id: "powerlifting",
    category: "Sức mạnh",
    name: "Powerlifting",
    tagline: "Ba Bài Kinh Điển",
    description:
      "Squat, Deadlift, Bench Press — nền tảng của mọi vận động viên sức mạnh.",
    image: Images.hero,
    duration: "75 phút",
    level: "Nâng cao",
  },
  {
    id: "hiit",
    category: "Cardio",
    name: "HIIT Circuit",
    tagline: "Tối Đa Trong Tối Thiểu",
    description:
      "Vòng lặp cường độ cực cao xen kẽ nghỉ ngắn — đốt calo tối ưu.",
    image: Images.parallax,
    duration: "30 phút",
    level: "Trung cấp",
  },
  {
    id: "recovery",
    category: "Linh hoạt",
    name: "Recovery Flow",
    tagline: "Phục Hồi Chủ Động",
    description:
      "Kéo giãn, foam rolling và thở có kiểm soát giúp cơ thể hồi phục nhanh hơn.",
    image: Images.trainer3,
    duration: "40 phút",
    level: "Mọi cấp độ",
  },
];
