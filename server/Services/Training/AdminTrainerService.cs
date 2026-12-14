using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IAdminTrainerService
{
    Task<PagedResultDto<AdminTrainerListItemDto>> GetAllAsync(AdminTrainerQueryParameters q);
    Task<AdminTrainerSummaryDto> GetSummaryAsync();
    Task<AdminTrainerDetailDto> GetByIdAsync(Guid id);
    Task<AdminTrainerDetailDto> CreateAsync(CreateTrainerRequestDto dto);
    Task<AdminTrainerDetailDto> UpdateAsync(Guid id, UpdateAdminTrainerRequestDto dto);

    // Trả về số buổi sắp tới đã bị huỷ (luôn 0 khi mở khoá) để controller báo cho admin.
    Task<int> SetStatusAsync(Guid id, bool isActive);
}

// Phía quản trị của PT: tìm kiếm / lọc / sắp xếp / phân trang, chi tiết, tạo, sửa, khoá.
// Tách khỏi TrainerService (danh sách công khai cho hội viên) vì mô hình truy vấn khác hẳn,
// giống AdminMemberService.
public class AdminTrainerService : IAdminTrainerService
{
    private readonly AppDbContext _db;
    public AdminTrainerService(AppDbContext db) => _db = db;

    // Lọc theo Role vì TrainerDetail có thể còn sót ở tài khoản đã đổi sang role khác.
    private IQueryable<TrainerDetail> Trainers() =>
        _db.TrainerDetails.Where(t => t.Profile.User.Role == UserRole.Trainer);

    private IQueryable<Profile> TrainerProfiles() =>
        _db.Profiles.Where(p => p.User.Role == UserRole.Trainer && p.TrainerDetail != null);

    // Chuỗi rỗng hoặc toàn khoảng trắng -> null, tránh lưu "" vào DB.
    private static string? CleanText(string? s) =>
        string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    // ------------------------------------------------------------ Danh sách

    public async Task<PagedResultDto<AdminTrainerListItemDto>> GetAllAsync(AdminTrainerQueryParameters q)
    {
        var now = DateTime.UtcNow;

        // Project 1 lần để lọc / sắp xếp / đếm đều chạy trong SQL.
        var query = Trainers().AsNoTracking().Select(t => new
        {
            Id = t.ProfileId,
            t.Profile.UserId,
            t.Profile.FullName,
            t.Profile.User.Email,
            t.Profile.PhoneNumber,
            t.Profile.AvatarUrl,
            t.Specialization,
            t.Bio,
            t.Profile.User.IsActive,
            t.Profile.CreatedAt,
            t.Profile.UpdatedAt,
            HasAvailability = t.Availabilities.Any(),
            UpcomingSessionCount = t.TrainingSchedules
                .Count(s => s.Status == ScheduleStatus.Booked && s.StartTime > now),
        });

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
            var pattern = $"%{s}%";
            query = query.Where(x =>
                EF.Functions.ILike(x.FullName, pattern) ||
                EF.Functions.ILike(x.Email, pattern) ||
                (x.PhoneNumber != null && EF.Functions.ILike(x.PhoneNumber, pattern)) ||
                (x.Specialization != null && EF.Functions.ILike(x.Specialization, pattern)));
        }

        query = q.AccountStatus?.ToLowerInvariant() switch
        {
            "active" => query.Where(x => x.IsActive),
            "locked" => query.Where(x => !x.IsActive),
            _ => query,
        };

        query = q.Availability?.ToLowerInvariant() switch
        {
            "set" => query.Where(x => x.HasAvailability),
            "none" => query.Where(x => !x.HasAvailability),
            _ => query,
        };

        // Whitelist cột sort; ThenBy Id để phân trang ổn định khi trùng giá trị.
        var desc = !string.Equals(q.Dir, "asc", StringComparison.OrdinalIgnoreCase);
        query = q.Sort switch
        {
            "fullName" => desc ? query.OrderByDescending(x => x.FullName).ThenBy(x => x.Id) : query.OrderBy(x => x.FullName).ThenBy(x => x.Id),
            "email" => desc ? query.OrderByDescending(x => x.Email).ThenBy(x => x.Id) : query.OrderBy(x => x.Email).ThenBy(x => x.Id),
            "updatedAt" => desc ? query.OrderByDescending(x => x.UpdatedAt).ThenBy(x => x.Id) : query.OrderBy(x => x.UpdatedAt).ThenBy(x => x.Id),
            "upcoming" => desc ? query.OrderByDescending(x => x.UpcomingSessionCount).ThenBy(x => x.Id) : query.OrderBy(x => x.UpcomingSessionCount).ThenBy(x => x.Id),
            _ => desc ? query.OrderByDescending(x => x.CreatedAt).ThenBy(x => x.Id) : query.OrderBy(x => x.CreatedAt).ThenBy(x => x.Id),
        };

        var totalCount = await query.CountAsync();
        var rows = await query.Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToListAsync();

        return new PagedResultDto<AdminTrainerListItemDto>
        {
            Items = rows.Select(x => new AdminTrainerListItemDto
            {
                Id = x.Id,
                UserId = x.UserId,
                FullName = x.FullName,
                Email = x.Email,
                PhoneNumber = x.PhoneNumber,
                AvatarUrl = x.AvatarUrl,
                Specialization = x.Specialization,
                Bio = x.Bio,
                IsActive = x.IsActive,
                HasAvailability = x.HasAvailability,
                UpcomingSessionCount = x.UpcomingSessionCount,
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt,
            }).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    public async Task<AdminTrainerSummaryDto> GetSummaryAsync()
    {
        // Số PT của một phòng tập rất nhỏ nên lấy 2 cờ bool mỗi người rồi đếm trong bộ nhớ cho gọn.
        var flags = await Trainers().AsNoTracking()
            .Select(t => new { t.Profile.User.IsActive, HasAvailability = t.Availabilities.Any() })
            .ToListAsync();

        return new AdminTrainerSummaryDto
        {
            Total = flags.Count,
            Active = flags.Count(x => x.IsActive),
            Locked = flags.Count(x => !x.IsActive),
            NoAvailability = flags.Count(x => x.IsActive && !x.HasAvailability),
        };
    }

    // ------------------------------------------------------------ Chi tiết

    public async Task<AdminTrainerDetailDto> GetByIdAsync(Guid id)
    {
        var t = await Trainers().AsNoTracking()
            .Include(x => x.Profile).ThenInclude(p => p.User)
            .FirstOrDefaultAsync(x => x.ProfileId == id);

        if (t == null)
            throw ApiException.NotFound("Không tìm thấy PT");

        var now = DateTime.UtcNow;

        var availabilities = await _db.TrainerAvailabilities.AsNoTracking()
            .Where(a => a.TrainerId == id)
            .ToListAsync();

        var sessions = _db.TrainingSchedules.AsNoTracking().Where(s => s.TrainerId == id);

        var byStatus = await sessions
            .GroupBy(s => s.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count);

        var stats = new AdminTrainerStatsDto
        {
            CompletedSessions = byStatus.GetValueOrDefault(ScheduleStatus.Completed),
            UpcomingSessions = await sessions.CountAsync(s =>
                s.Status == ScheduleStatus.Booked && s.StartTime > now),
            PendingConfirmSessions = await sessions.CountAsync(s =>
                s.Status == ScheduleStatus.Booked && s.EndTime <= now),
            CancelledSessions = byStatus.GetValueOrDefault(ScheduleStatus.Cancelled)
                              + byStatus.GetValueOrDefault(ScheduleStatus.LateCancelled),
            NoShowSessions = byStatus.GetValueOrDefault(ScheduleStatus.NoShow),
            MemberCount = await sessions.Select(s => s.MemberId).Distinct().CountAsync(),
            WeeklyAvailableHours = Math.Round(
                availabilities.Sum(a => (a.EndTime - a.StartTime).TotalHours), 1),
        };

        var upcoming = await sessions
            .Where(s => s.Status == ScheduleStatus.Booked && s.StartTime > now)
            .OrderBy(s => s.StartTime)
            .Take(5)
            .Select(s => new AdminTrainerUpcomingSessionDto
            {
                Id = s.Id,
                MemberId = s.MemberId,
                MemberName = s.Member.Profile.FullName,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Notes = s.Notes,
            })
            .ToListAsync();

        return new AdminTrainerDetailDto
        {
            Id = t.ProfileId,
            UserId = t.Profile.UserId,
            FullName = t.Profile.FullName,
            Email = t.Profile.User.Email,
            PhoneNumber = t.Profile.PhoneNumber,
            AvatarUrl = t.Profile.AvatarUrl,
            Specialization = t.Specialization,
            Bio = t.Bio,
            IsActive = t.Profile.User.IsActive,
            HasAvailability = availabilities.Count > 0,
            UpcomingSessionCount = stats.UpcomingSessions,
            CreatedAt = t.Profile.CreatedAt,
            UpdatedAt = t.Profile.UpdatedAt,

            Gender = t.Profile.Gender,
            DateOfBirth = t.Profile.DateOfBirth,
            AddressLine = t.Profile.AddressLine,
            Ward = t.Profile.Ward,
            Province = t.Profile.Province,

            Stats = stats,
            // Dùng chung cách sắp xếp (Thứ hai đầu tuần) với màn PT tự quản lý giờ rảnh.
            Availability = TrainerAvailabilityService.ToItems(availabilities),
            UpcomingSessions = upcoming,
        };
    }

    // ----------------------------------------------------------- Tạo / sửa

    public async Task<AdminTrainerDetailDto> CreateAsync(CreateTrainerRequestDto dto)
    {
        var email = dto.Email.Trim();

        var emailExists = await _db.Users.AnyAsync(u => u.Email == email);
        if (emailExists)
            throw ApiException.BadRequest("Email đã được sử dụng");

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = UserRole.Trainer,
            IsActive = true
        };

        var profile = new Profile
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            FullName = dto.FullName.Trim(),
            PhoneNumber = CleanText(dto.PhoneNumber)
        };

        var trainerDetail = new TrainerDetail
        {
            ProfileId = profile.Id,
            Specialization = CleanText(dto.Specialization),
            Bio = CleanText(dto.Bio)
        };

        _db.Users.Add(user);
        _db.Profiles.Add(profile);
        _db.TrainerDetails.Add(trainerDetail);
        await _db.SaveChangesAsync();

        return await GetByIdAsync(profile.Id);
    }

    public async Task<AdminTrainerDetailDto> UpdateAsync(Guid id, UpdateAdminTrainerRequestDto dto)
    {
        var profile = await TrainerProfiles()
            .Include(p => p.TrainerDetail)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (profile == null)
            throw ApiException.NotFound("Không tìm thấy PT");

        if (dto.DateOfBirth.HasValue
            && dto.DateOfBirth.Value > DateOnly.FromDateTime(DateTime.UtcNow))
            throw ApiException.BadRequest("Ngày sinh không hợp lệ");

        profile.FullName = dto.FullName.Trim();
        profile.PhoneNumber = CleanText(dto.PhoneNumber);
        profile.Gender = dto.Gender;
        profile.DateOfBirth = dto.DateOfBirth;
        profile.AddressLine = CleanText(dto.AddressLine);
        profile.Ward = CleanText(dto.Ward);
        profile.Province = CleanText(dto.Province);
        profile.UpdatedAt = DateTime.UtcNow;

        profile.TrainerDetail!.Specialization = CleanText(dto.Specialization);
        profile.TrainerDetail.Bio = CleanText(dto.Bio);

        await _db.SaveChangesAsync();

        return await GetByIdAsync(id);
    }

    // ------------------------------------------------------- Khoá / mở khoá

    public async Task<int> SetStatusAsync(Guid id, bool isActive)
    {
        var trainer = await Trainers()
            .Include(t => t.Profile).ThenInclude(p => p.User)
            .FirstOrDefaultAsync(t => t.ProfileId == id);

        if (trainer == null)
            throw ApiException.NotFound("Không tìm thấy PT");

        var user = trainer.Profile.User;
        user.IsActive = isActive;
        user.UpdatedAt = DateTime.UtcNow;

        var cancelled = 0;

        if (!isActive)
        {
            // Khoá PT thì đá ra khỏi mọi thiết bị ngay (giống AdminMemberService.SetStatusAsync)...
            var activeTokens = await _db.RefreshTokens
                .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
                .ToListAsync();
            foreach (var t in activeTokens) t.RevokedAt = DateTime.UtcNow;

            // ...và huỷ (hoàn buổi) các buổi sắp tới chưa diễn ra, để hội viên không bị mất buổi oan.
            var now = DateTime.UtcNow;
            var upcoming = await _db.TrainingSchedules
                .Where(s => s.TrainerId == id && s.Status == ScheduleStatus.Booked && s.StartTime > now)
                .ToListAsync();

            foreach (var s in upcoming)
            {
                s.Status = ScheduleStatus.Cancelled;
                s.CancelReason = "PT ngừng hoạt động";
                s.UpdatedAt = now;
            }

            cancelled = upcoming.Count;
        }

        await _db.SaveChangesAsync();
        return cancelled;
    }
}
