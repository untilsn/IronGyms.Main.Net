using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

// Phần công khai cho hội viên chọn PT. Quản trị PT (danh sách có phân trang, chi tiết, tạo, sửa, khoá)
// nằm ở AdminTrainerService vì mô hình truy vấn khác hẳn.
public interface ITrainerService
{
    // Client: danh sách PT đang hoạt động, chỉ thông tin công khai.
    Task<List<TrainerListItemDto>> GetPublicListAsync();
}

public class TrainerService : ITrainerService
{
    private readonly AppDbContext _db;

    public TrainerService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<TrainerListItemDto>> GetPublicListAsync()
    {
        var trainers = await _db.TrainerDetails
            .AsNoTracking()
            .Include(t => t.Profile).ThenInclude(p => p.User)
            .Where(t => t.Profile.User.IsActive)
            .OrderBy(t => t.Profile.FullName)
            .ToListAsync();

        return trainers.Select(MapToPublic).ToList();
    }

    private static TrainerListItemDto MapToPublic(TrainerDetail t) => new()
    {
        Id = t.ProfileId,
        FullName = t.Profile.FullName,
        AvatarUrl = t.Profile.AvatarUrl,
        Specialization = t.Specialization,
        Bio = t.Bio
    };
}
