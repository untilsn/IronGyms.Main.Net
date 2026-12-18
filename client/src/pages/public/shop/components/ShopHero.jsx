import PageHero from "@/components/ui/PageHero";
import { Images } from "@/assets/images";

export default function ShopHero() {
  return (
    <PageHero
      image={Images.shopHero}
      imageAlt="Cửa hàng IronGyms"
      eyebrow="Trang bị cho hành trình"
      title="Cửa Hàng"
    />
  );
}
