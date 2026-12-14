import { Search } from "lucide-react";
import Button from "@/components/ui/Button";

export default function AdminNotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-box border border-base-content/10 bg-base-200 text-base-content/40">
        <Search size={24} />
      </span>
      <h1 className="heading-vn mt-6 font-display text-2xl font-bold tracking-wide uppercase">
        Không tìm thấy trang
      </h1>
      <p className="mt-2 text-sm text-base-content/55">
        Đường dẫn quản trị này không tồn tại hoặc đã được chuyển đi.
      </p>
      <Button
        to="/admin"
        variant="outline"
        size="sm"
        className="mt-6 rounded-lg"
      >
        Về tổng quan
      </Button>
    </div>
  );
}
