import { Mail } from "lucide-react";
import {
  SiInstagram,
  SiFacebook,
  SiTiktok,
  SiZalo,
} from "@icons-pack/react-simple-icons";
import { cn } from "@/utils/cn";

// Icon logo brand + màu hover đặc trưng riêng từng mạng xã hội -
// màu chỉ áp dụng lúc hover, còn mặc định luôn dùng currentColor để
// đồng bộ với icon lucide khác trong navbar/footer (không tự vẽ màu brand
// cố định vì sẽ rối mắt trên nền tối và không khớp theme).
const SOCIALS = {
  instagram: { Icon: SiInstagram, hoverClass: "hover:text-[#E4405F]" },
  facebook: { Icon: SiFacebook, hoverClass: "hover:text-[#1877F2]" },
  tiktok: { Icon: SiTiktok, hoverClass: "hover:text-[#00F2EA]" },
  zalo: { Icon: SiZalo, hoverClass: "hover:text-[#0068FF]" },
  mail: { Icon: Mail, hoverClass: "hover:text-primary" },
};

export default function SocialIcon({ type, size = 18, className, ...props }) {
  const entry = SOCIALS[type] ?? SOCIALS.mail;
  const { Icon, hoverClass } = entry;

  return (
    <Icon
      size={size}
      // color="currentColor" bắt buộc với react-simple-icons - nếu bỏ qua,
      // icon tự vẽ màu brand gốc bất kể class Tailwind truyền vào.
      color="currentColor"
      className={cn(
        "text-base-content/60 transition-colors",
        hoverClass,
        className,
      )}
      {...props}
    />
  );
}
