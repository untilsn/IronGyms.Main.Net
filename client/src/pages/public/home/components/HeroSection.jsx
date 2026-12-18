import { Images } from "@/assets/images";
import Button from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center pb-20">
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-40 md:bg-fixed"
        style={{ backgroundImage: `url(${Images.homeHero})` }}
        role="img"
        aria-label="Phòng tập IronGyms với hàng tạ và thiết bị trong ánh sáng đỏ"
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-base-100 via-base-100/60 to-transparent" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-base-100 via-transparent to-transparent" />

      <div className="wrapper relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="mb-4 block text-sm font-bold tracking-[0.2em] text-primary uppercase">
              Đánh thức tiềm năng nguyên bản của bạn
            </span>
            <h1 className="heading-vn mb-8 font-display text-6xl font-bold tracking-tight uppercase md:text-7xl xl:text-8xl">
              <span className="block">Nền Tảng</span>
              <span className="text-gradient-primary mt-3 block">
                Bắt Đầu Từ Đây.
              </span>
            </h1>
            <p className="mb-12 max-w-xl text-base leading-relaxed text-base-content/70">
              Vượt ra khỏi ánh đèn neon và sự ồn ào. IronGyms là trải nghiệm rèn
              luyện được thiết kế cho những ai đòi hỏi hiệu suất và phục hồi
              đỉnh cao.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                to="/register"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={20} />}
                className="rounded-none"
              >
                Tham gia ngay
              </Button>

              <Button
                href="#programs"
                variant="outline"
                size="lg"
                className="rounded-none"
              >
                Khám phá chương trình
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
