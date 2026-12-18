import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Images } from "@/assets/images";

const brands = [
  { src: Images.aboutBrand1, alt: "Nutrition Supplements" },
  { src: Images.aboutBrand2, alt: "Fitness" },
  { src: Images.aboutBrand3, alt: "Mountain Sport" },
  { src: Images.aboutBrand4, alt: "Spartan Athletic" },
  { src: Images.aboutBrand5, alt: "Đối tác" },
];

export default function BrandsCarousel() {
  // stopOnInteraction mặc định là true - tự dừng khi người dùng kéo tay,
  // không cần tự viết thêm handler pointerDown để ép dừng như trước.
  const [emblaRef] = useEmblaCarousel(
    { loop: true, dragFree: true, align: "start" },
    [Autoplay({ delay: 2500 })],
  );

  return (
    <section className="relative bg-base-300 py-10">
      {/* Dải mờ 2 bên mép để ảnh không bị "cắt cụt" đột ngột */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-base-300 to-transparent md:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-base-300 to-transparent md:w-32" />

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex cursor-grab active:cursor-grabbing wrapper">
          {brands.map((brand, i) => (
            <div
              key={i}
              className="flex min-w-0 flex-[0_0_50%] items-center justify-center px-8 sm:flex-[0_0_33%] md:flex-[0_0_20%]"
            >
              <img
                src={brand.src}
                alt={brand.alt}
                loading="lazy"
                className="h-20 w-auto object-contain opacity-70 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
