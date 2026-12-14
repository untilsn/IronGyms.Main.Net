import { useRef } from "react";
import { Camera } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useUpdateAvatar } from "@/hooks/useProfile";
import { notify } from "@/utils/toast";

// Khớp giới hạn của CloudinaryService phía backend để báo lỗi ngay, khỏi tốn 1 request.
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

export default function AvatarCard({ profile }) {
  const inputRef = useRef(null);
  const updateAvatar = useUpdateAvatar();

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // cho phép chọn lại đúng file đó ở lần sau
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type))
      return notify.error("Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP");
    if (file.size > MAX_SIZE) return notify.error("Ảnh vượt quá 5MB");

    updateAvatar.mutate(file, {
      onSuccess: (res) =>
        notify.success(res?.message ?? "Đã cập nhật ảnh đại diện"),
      onError: (err) => notify.apiError(err, "Cập nhật ảnh thất bại"),
    });
  };

  return (
    <section className="flex items-center gap-5 rounded-box border border-base-content/10 bg-base-200 p-6">
      <Avatar
        src={profile.avatarUrl}
        name={profile.fullName}
        className="size-20 text-2xl"
      />

      <div className="min-w-0">
        <p className="truncate font-display text-xl font-bold tracking-wide uppercase">
          {profile.fullName}
        </p>
        {profile.email && (
          <p className="truncate text-sm text-base-content/50">
            {profile.email}
          </p>
        )}

        <Button
          size="sm"
          variant="outline"
          fullWidth={false}
          loading={updateAvatar.isPending}
          leftIcon={<Camera size={14} />}
          onClick={() => inputRef.current?.click()}
          className="mt-3 rounded-lg"
        >
          Đổi ảnh đại diện
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={handleChange}
        />
      </div>
    </section>
  );
}
