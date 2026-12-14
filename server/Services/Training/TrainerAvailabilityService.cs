using System.Globalization;
using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

// PT tự quản lý giờ rảnh của mình (userId lấy từ JWT). Tách khỏi TrainerService vì
// đây là việc của riêng Trainer, không liên quan danh sách công khai hay quản trị.
public interface ITrainerAvailabilityService
{
    Task<List<AvailabilityItemDto>> GetMyAvailabilityAsync(Guid userId);
    Task<List<AvailabilityItemDto>> ReplaceMyAvailabilityAsync(Guid userId, UpdateAvailabilityRequestDto dto);
}

public class TrainerAvailabilityService : ITrainerAvailabilityService
{
    private static readonly string[] TimeFormats = { "HH:mm", "H:mm", "HH:mm:ss" };

    private readonly AppDbContext _db;

    public TrainerAvailabilityService(AppDbContext db)
    {
        _db = db;
    }

    // ------------------------------------------------- PT tự quản lý giờ rảnh

    public async Task<List<AvailabilityItemDto>> GetMyAvailabilityAsync(Guid userId)
    {
        var trainerId = await ResolveTrainerIdAsync(userId);

        var rules = await _db.TrainerAvailabilities
            .AsNoTracking()
            .Where(a => a.TrainerId == trainerId)
            .ToListAsync();

        return ToItems(rules);
    }

    public async Task<List<AvailabilityItemDto>> ReplaceMyAvailabilityAsync(Guid userId, UpdateAvailabilityRequestDto dto)
    {
        var trainerId = await ResolveTrainerIdAsync(userId);
        var newRules = ParseAndValidate(trainerId, dto);

        // Ghi đè cả tuần trong 1 SaveChanges (atomic). KHÔNG đụng tới các buổi đã đặt:
        // booking có sẵn vẫn giữ nguyên, giờ rảnh mới chỉ quyết định slot trống từ nay về sau.
        var existing = await _db.TrainerAvailabilities.Where(a => a.TrainerId == trainerId).ToListAsync();
        _db.TrainerAvailabilities.RemoveRange(existing);
        _db.TrainerAvailabilities.AddRange(newRules);
        await _db.SaveChangesAsync();

        return ToItems(newRules);
    }

    // -------------------------------------------------------------- Helpers

    private async Task<Guid> ResolveTrainerIdAsync(Guid userId)
    {
        var trainerId = await _db.TrainerDetails
            .Where(t => t.Profile.UserId == userId)
            .Select(t => (Guid?)t.ProfileId)
            .FirstOrDefaultAsync();

        if (trainerId == null)
            throw ApiException.Forbidden("Chỉ tài khoản Trainer mới thực hiện được hành động này");

        return trainerId.Value;
    }

    private static List<TrainerAvailability> ParseAndValidate(Guid trainerId, UpdateAvailabilityRequestDto dto)
    {
        var rules = new List<TrainerAvailability>();

        foreach (var item in dto.Items)
        {
            if (!TryParseTime(item.StartTime, out var start) || !TryParseTime(item.EndTime, out var end))
                throw ApiException.BadRequest("Giờ không hợp lệ, cần định dạng HH:mm (vd 06:00)");

            // Lưu ý: TimeOnly - TimeOnly "quấn vòng" qua nửa đêm (06:00 - 10:00 = 20 giờ),
            // nên phải so sánh end <= start tường minh thay vì chỉ trừ rồi xét dấu.
            if (end <= start)
                throw ApiException.BadRequest("Giờ kết thúc phải sau giờ bắt đầu");

            if ((end - start).TotalMinutes < ScheduleRules.SlotMinutes)
                throw ApiException.BadRequest($"Mỗi khung giờ phải dài ít nhất {ScheduleRules.SlotMinutes} phút");

            rules.Add(new TrainerAvailability
            {
                Id = Guid.NewGuid(),
                TrainerId = trainerId,
                DayOfWeek = item.DayOfWeek,
                StartTime = start,
                EndTime = end
            });
        }

        // Các khung giờ trong cùng một ngày không được chồng nhau (nếu chồng sẽ sinh slot trùng).
        foreach (var day in rules.GroupBy(r => r.DayOfWeek))
        {
            var sorted = day.OrderBy(r => r.StartTime).ToList();
            for (var i = 1; i < sorted.Count; i++)
            {
                if (sorted[i].StartTime < sorted[i - 1].EndTime)
                    throw ApiException.BadRequest("Các khung giờ trong cùng một ngày không được chồng nhau");
            }
        }

        return rules;
    }

    private static bool TryParseTime(string? value, out TimeOnly time)
        => TimeOnly.TryParseExact(value?.Trim(), TimeFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out time);

    // internal: AdminTrainerService dùng lại để trả giờ rảnh của PT theo đúng cách sắp xếp này.
    internal static List<AvailabilityItemDto> ToItems(IEnumerable<TrainerAvailability> rules)
        => rules
            .OrderBy(r => ((int)r.DayOfWeek + 6) % 7) // Thứ hai đầu tuần, Chủ nhật cuối
            .ThenBy(r => r.StartTime)
            .Select(r => new AvailabilityItemDto
            {
                DayOfWeek = r.DayOfWeek,
                StartTime = r.StartTime.ToString("HH:mm", CultureInfo.InvariantCulture),
                EndTime = r.EndTime.ToString("HH:mm", CultureInfo.InvariantCulture)
            })
            .ToList();
}
