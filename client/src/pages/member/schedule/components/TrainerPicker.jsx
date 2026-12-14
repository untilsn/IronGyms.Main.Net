import { Users } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { CardEmpty } from "@/components/account/DashboardCard";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";

export default function TrainerPicker({
  trainers,
  selectedId,
  loading,
  isError,
  onSelect,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-box bg-base-300" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-6 text-center">
        <p className="mb-3 text-sm text-error">
          Không tải được danh sách huấn luyện viên.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer text-sm text-primary underline-offset-4 hover:underline"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (trainers.length === 0) {
    return (
      <CardEmpty icon={Users} text="Hiện chưa có huấn luyện viên nào." />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {trainers.map((trainer) => {
        const active = trainer.id === selectedId;

        return (
          <button
            key={trainer.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(trainer.id)}
            className={cn(
              "flex items-center gap-4 rounded-box border p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
              active
                ? "border-primary bg-primary/5"
                : "border-base-content/10 hover:border-base-content/30",
            )}
          >
            <Avatar
              src={getImageUrl(trainer.avatarUrl)}
              name={trainer.fullName}
              className="size-14 text-xl"
            />
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold tracking-wide uppercase">
                {trainer.fullName}
              </span>
              {trainer.specialization && (
                <span className="mt-0.5 block truncate text-xs text-primary">
                  {trainer.specialization}
                </span>
              )}
              {trainer.bio && (
                <span className="mt-1 line-clamp-2 text-xs text-base-content/50">
                  {trainer.bio}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
