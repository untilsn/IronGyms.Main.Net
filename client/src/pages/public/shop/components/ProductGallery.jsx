import { getImageUrl } from "@/utils/getImageUrl";

export default function ProductGallery({ image, alt }) {
  return (
    <div className="aspect-square overflow-hidden rounded-box bg-base-200">
      <img
        src={getImageUrl(image)}
        alt={alt}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
