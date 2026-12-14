using IronGyms.Api.Models;

namespace IronGyms.Api.Services;

// Quy tắc nghiệp vụ đặt lịch PT - muốn đổi số thì đổi ở đây.
public static class ScheduleRules
{
    // Mỗi slot cố định 60 phút để đơn giản: StartTime duy nhất là đủ để phát hiện trùng.
    public const int SlotMinutes = 60;

    // Đặt xa tối đa (ngày), và không vượt EndDate của gói.
    public const int MaxDaysAhead = 30;

    // Số ngày tối đa của một lần xem slot.
    public const int MaxSlotRangeDays = 14;

    // Số ngày tối đa khi PT xem lịch dạy (from/to).
    public const int MaxScheduleRangeDays = 31;

    // Đặt trước tối thiểu.
    public static readonly TimeSpan MinLeadTime = TimeSpan.FromHours(2);

    // Huỷ từ mốc này trở lên trước giờ tập thì miễn phí (hoàn buổi), muộn hơn là mất buổi.
    public static readonly TimeSpan FreeCancelWindow = TimeSpan.FromHours(12);

    // Chỉ được đánh dấu vắng mặt (no-show) sau giờ bắt đầu ngần này phút.
    public static readonly TimeSpan NoShowGracePeriod = TimeSpan.FromMinutes(15);
}

// Việt Nam không có giờ mùa hè nên dùng offset cố định UTC+7 (cùng cách DashboardService đang làm),
// tránh phụ thuộc tz database của hệ điều hành. Dữ liệu lưu DB luôn là UTC.
public static class VnTime
{
    public static readonly TimeSpan Offset = TimeSpan.FromHours(7);

    // Ngày + giờ VN -> UTC (Kind = Utc). Npgsql (timestamptz) chỉ nhận DateTime Kind = Utc.
    public static DateTime ToUtc(DateOnly date, TimeOnly time)
        => DateTime.SpecifyKind(date.ToDateTime(time) - Offset, DateTimeKind.Utc);

    public static DateTime ToLocal(DateTime utc)
        => DateTime.SpecifyKind(utc, DateTimeKind.Unspecified) + Offset;

    public static DateOnly TodayLocal()
        => DateOnly.FromDateTime(ToLocal(DateTime.UtcNow));

    // Chuẩn hoá DateTime client gửi về UTC (Unspecified coi là UTC) - tránh Npgsql ném lỗi
    // với Kind khác Utc và đảm bảo unique index so sánh đúng.
    public static DateTime AsUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
    };

    private static int Minutes(TimeOnly t) => t.Hour * 60 + t.Minute;

    // Slot bắt đầu lúc startUtc có nằm trọn trong một khung giờ rảnh không.
    public static bool IsInAvailability(DateTime startUtc, IEnumerable<TrainerAvailability> rules)
    {
        var local = ToLocal(startUtc);
        var minute = local.Hour * 60 + local.Minute;

        return rules.Any(r =>
        {
            var from = Minutes(r.StartTime);
            return r.DayOfWeek == local.DayOfWeek
                && minute >= from
                && minute + ScheduleRules.SlotMinutes <= Minutes(r.EndTime)
                && (minute - from) % ScheduleRules.SlotMinutes == 0;
        });
    }

    // Giờ bắt đầu (phút trong ngày) của các slot sinh ra từ một khung giờ rảnh.
    public static IEnumerable<int> SlotStartMinutes(TimeOnly start, TimeOnly end)
    {
        var to = Minutes(end);
        for (var m = Minutes(start); m + ScheduleRules.SlotMinutes <= to; m += ScheduleRules.SlotMinutes)
            yield return m;
    }
}
