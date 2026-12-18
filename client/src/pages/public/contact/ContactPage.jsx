import PageHero from "@/components/ui/PageHero";
import { Images } from "@/assets/images";
import ContactForm from "./components/ContactForm";
import LocationCard from "./components/LocationCard";
import HoursInfo from "./components/HoursInfo";
import QuickContact from "./components/QuickContact";

export default function ContactPage() {
  return (
    <>
      <PageHero
        image={Images.contactHero}
        imageAlt="Không gian phòng tập IronGyms"
        eyebrow="Luôn sẵn sàng hỗ trợ"
        title="Kết Nối Với Chúng Tôi"
        description="Dù bạn đang tìm huấn luyện viên riêng hay chỉ muốn ghé thăm không gian tập, chúng tôi luôn sẵn sàng đồng hành cùng bạn."
      />

      <main className="wrapper py-16 md:py-24">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <div className="space-y-12 lg:col-span-5">
            <LocationCard />
            <HoursInfo />
            <QuickContact />
          </div>
        </div>
      </main>
    </>
  );
}
