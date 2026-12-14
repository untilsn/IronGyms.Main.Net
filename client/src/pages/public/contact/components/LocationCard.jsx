import { MapPin } from "lucide-react";

const ADDRESS = "77 Đường Công Nghiệp, Q. Bình Thạnh, TP.HCM";
const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`;

export default function LocationCard() {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-box shadow-2xl">
      <iframe
        title="Bản đồ vị trí IronGyms"
        src={MAP_EMBED_URL}
        className="h-full w-full grayscale transition-all duration-500 group-hover:grayscale-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />

      <div className="pointer-events-none absolute bottom-6 left-6 z-10 flex items-center gap-4 rounded-field bg-primary p-4 shadow-lg">
        <MapPin size={26} className="text-primary-content" />
        <div className="text-primary-content">
          <p className="text-[10px] font-bold tracking-widest uppercase opacity-80">
            Địa chỉ
          </p>
          <p className="font-bold">{ADDRESS}</p>
        </div>
      </div>
    </div>
  );
}
