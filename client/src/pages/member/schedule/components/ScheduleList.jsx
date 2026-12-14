import { CalendarDays } from "lucide-react";
import Button from "@/components/ui/Button";
import { CardEmpty } from "@/components/account/DashboardCard";
import ScheduleItem from "./ScheduleItem";

export default function ScheduleList({ items, emptyText, showBookCta, onCancel }) {
  if (items.length === 0) {
    return (
      <CardEmpty
        icon={CalendarDays}
        text={emptyText}
        action={
          showBookCta && (
            <Button
              to="/dashboard/schedule/book"
              size="sm"
              fullWidth={false}
              className="rounded-lg"
            >
              Đặt lịch PT
            </Button>
          )
        }
      />
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((schedule) => (
        <ScheduleItem
          key={schedule.id}
          schedule={schedule}
          onCancel={onCancel}
        />
      ))}
    </ul>
  );
}
