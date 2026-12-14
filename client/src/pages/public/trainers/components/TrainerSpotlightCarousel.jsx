import { useState } from "react";
import { trainers } from "@/pages/public/trainers/trainersData";
import SocialIcon from "@/components/ui/SocialIcon";
import Button from "@/components/ui/Button";
import CarouselArrowButton from "@/components/ui/CarouselArrowButton";

const FADE_MS = 200;

export default function TrainerSpotlightCarousel() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  const trainer = trainers[index];

  const goTo = (nextIndex) => {
    // Chặn thao tác mới trong lúc đang mờ dần - đây là chỗ sửa lỗi
    // bấm nhanh prev/next chồng lên nhau gây nhảy lộn xộn.
    if (nextIndex === index || !visible) return;

    setVisible(false);
    setTimeout(() => {
      setIndex(nextIndex);
      setVisible(true);
    }, FADE_MS);
  };

  const goPrev = () => goTo(index === 0 ? trainers.length - 1 : index - 1);
  const goNext = () => goTo(index === trainers.length - 1 ? 0 : index + 1);

  return (
    <section className="py-16 md:py-24">
      <div className="wrapper">
        <span className="mb-2 block text-sm font-bold tracking-widest text-primary uppercase">
          Gặp gỡ
        </span>
        <h2 className="mb-4 font-display text-4xl font-black tracking-tight uppercase md:text-5xl">
          Đội Ngũ Huấn Luyện Viên
        </h2>
        <p className="mb-10 max-w-lg text-base-content/60">
          Tìm hiểu những người đồng hành cùng bạn — huấn luyện viên chứng chỉ,
          truyền động lực và dẫn dắt bạn đến mục tiêu.
        </p>

        <div className="flex flex-col items-center justify-center gap-6 lg:flex-row lg:items-stretch">
          <TrainerContentPanel
            trainer={trainer}
            visible={visible}
            onPrev={goPrev}
            onNext={goNext}
            current={index + 1}
            total={trainers.length}
          />
          <TrainerImagePanel trainer={trainer} visible={visible} />
        </div>
      </div>
    </section>
  );
}

function TrainerContentPanel({
  trainer,
  visible,
  onPrev,
  onNext,
  current,
  total,
}) {
  return (
    <div className="relative h-[400px] flex-1 rounded-box border border-base-content/10 bg-base-200/40 p-6 backdrop-blur-xl sm:p-10">
      <div
        className={`flex gap-6 transition-opacity duration-200 sm:gap-8 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="hidden flex-col items-center gap-4 sm:flex">
          <span className="w-px grow bg-base-content/15" />
          <div className="flex flex-col gap-4">
            {trainer.socials.map((social) => (
              <a
                key={social.type}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="text-base-content/50 transition hover:text-primary"
              >
                <SocialIcon type={social.type} />
              </a>
            ))}
          </div>
          <span className="w-px grow bg-base-content/15" />
        </div>

        <div className="flex-1">
          <h3 className="mb-1 font-display text-3xl font-black tracking-tight uppercase sm:text-4xl">
            {trainer.name}
          </h3>
          <p className="mb-4 text-sm font-bold text-primary">{trainer.title}</p>
          <p className="mb-6 text-base-content/60">{trainer.bio}</p>
          <div className="mb-8 flex flex-wrap items-center gap-x-1 gap-y-2 text-xs text-base-content/40">
            {trainer.tags.map((tag, i) => (
              <span key={tag} className="flex items-center">
                {tag}
                {i < trainer.tags.length - 1 && (
                  <span className="mx-2.5 h-1.5 w-1.5 rounded-full bg-gradient-to-r from-primary to-accent" />
                )}
              </span>
            ))}
          </div>
          {/* Dữ liệu PT ở trang này là tĩnh (trainersData.js) nên chỉ dẫn tới trang đặt lịch, chưa chọn sẵn PT. */}
          <Button to="/dashboard/schedule/book" size="sm" className="rounded-lg">
            Đặt lịch buổi tập
          </Button>
        </div>
      </div>

      <div className="absolute right-6 bottom-6 hidden items-center gap-4 sm:flex">
        {/* disabled={!visible}: vô hiệu nút trong lúc đang mờ dần, người dùng
            thấy rõ carousel đang bận, không tưởng bấm bị "trôi mất" */}
        <CarouselArrowButton
          direction="prev"
          variant="ghost"
          onClick={onPrev}
          disabled={!visible}
        />
        <span className="text-xs text-base-content/40">
          {current} / {total}
        </span>
        <CarouselArrowButton
          direction="next"
          variant="ghost"
          onClick={onNext}
          disabled={!visible}
        />
      </div>
    </div>
  );
}

function TrainerImagePanel({ trainer, visible }) {
  return (
    <div className="hidden overflow-hidden rounded-box lg:block lg:h-auto lg:w-[420px]">
      <img
        src={trainer.image}
        alt={trainer.name}
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
