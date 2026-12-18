import { useState } from "react";
import { Images } from "@/assets/images";
import ProgramsFilterBar from "./components/ProgramsFilterBar";
import ProgramCard from "./components/ProgramCard";
import { programs, programCategories } from "./programsData";
import PageHero from "@/components/ui/PageHero";
import NewsletterCta from "@/components/ui/NewsletterCta";

export default function ProgramsPage() {
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  const filteredPrograms =
    activeCategory === "Tất cả"
      ? programs
      : programs.filter((p) => p.category === activeCategory);

  return (
    <main>
      <PageHero
        eyebrow="Lộ trình rèn luyện"
        title="Chương Trình Tập"
        description="Mỗi chương trình được thiết kế với mục tiêu rõ ràng — chọn đúng lộ trình cho hành trình của bạn."
        image={Images.programsHero}
        imageAlt="Vận động viên nâng tạ đơn trong phòng tập"
      />

      <section className="wrapper py-24">
        <ProgramsFilterBar
          categories={programCategories}
          active={activeCategory}
          onChange={setActiveCategory}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPrograms.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </section>

      <NewsletterCta />
    </main>
  );
}
