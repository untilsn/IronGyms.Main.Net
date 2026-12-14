import { Images } from "@/assets/images";

export default function PricingHero() {
  return (
    <header className="relative overflow-hidden">
      {/* Ảnh nền mờ - cùng kỹ thuật với HeroSection/PageHero để đồng bộ toàn site */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-30 md:bg-fixed"
        style={{ backgroundImage: `url(${Images.pricingHero ?? Images.hero})` }}
        role="img"
        aria-label="Không gian phòng tập IronGyms"
      />
      {/* Overlay dọc: làm dịu mép trên/dưới section */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-base-100 via-transparent to-base-100" />
      {/* Overlay ngang nhẹ: giữ độ tương phản chữ mà vẫn thấy ảnh xuyên qua */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-base-100/80 via-base-100/40 to-transparent md:to-base-100/10" />

      <div className="wrapper relative z-10 pt-32 pb-16 text-center md:pt-40 md:pb-24 md:text-left">
        <h1 className="mb-6 font-display text-6xl leading-[0.9] font-black tracking-tight text-primary/90 uppercase [text-shadow:0_0_40px_color-mix(in_oklch,var(--color-primary)_20%,transparent)] md:text-8xl">
          Chọn Cấp Độ <br />
          <span className="text-gradient-primary">Của Bạn.</span>
        </h1>
        <p className="mx-auto max-w-xl text-lg font-medium text-base-content/70 md:mx-0">
          Các gói tập hiệu suất cao dành cho người tập nghiêm túc. Không phí ẩn,
          chỉ có kết quả thật.
        </p>
      </div>
    </header>
  );
}
