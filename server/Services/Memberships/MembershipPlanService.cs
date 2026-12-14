using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IMembershipPlanService
{
    // isActive = null -> lấy tất cả (chỉ Admin dùng); true/false -> lọc đúng trạng thái đó.
    Task<List<MembershipPlanResponseDto>> GetAllAsync(bool? isActive);

    // includeInactive = false -> Client gọi, ẩn gói đã tắt (trả 404 luôn, không lộ gói đó tồn tại).
    Task<List<AdminMembershipPlanResponseDto>> GetAllForAdminAsync(bool? isActive);
    Task<AdminMembershipPlanResponseDto> GetByIdForAdminAsync(Guid id);
    Task<AdminMembershipPlanResponseDto> SetStatusAsync(Guid id, bool isActive);
    Task<MembershipPlanResponseDto> GetByIdAsync(Guid id, bool includeInactive);

    Task<MembershipPlanResponseDto> CreateAsync(CreateMembershipPlanRequestDto dto);
    Task<MembershipPlanResponseDto> UpdateAsync(Guid id, UpdateMembershipPlanRequestDto dto);
    Task SoftDeleteAsync(Guid id);
}

public class MembershipPlanService : IMembershipPlanService
{
    private readonly AppDbContext _db;

    public MembershipPlanService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<MembershipPlanResponseDto>> GetAllAsync(bool? isActive)
    {
        var query = _db.MembershipPlans.AsQueryable();

        if (isActive.HasValue)
            query = query.Where(p => p.IsActive == isActive.Value);

        // Lấy entity về trước rồi mới map bằng LINQ to Objects - EF Core không thể dịch
        // lời gọi hàm C# tuỳ ý (MapToDto) thành SQL nếu gọi ngay trong .Select() ở tầng query.
        var plans = await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        return plans.Select(MapToDto).ToList();
    }

    public async Task<MembershipPlanResponseDto> GetByIdAsync(Guid id, bool includeInactive)
    {
        var plan = await _db.MembershipPlans.FirstOrDefaultAsync(p => p.Id == id);

        if (plan == null || (!includeInactive && !plan.IsActive))
            throw ApiException.NotFound("Không tìm thấy gói tập");

        return MapToDto(plan);
    }

    public async Task<List<AdminMembershipPlanResponseDto>> GetAllForAdminAsync(bool? isActive)
    {
        var query = _db.MembershipPlans.AsNoTracking().AsQueryable();

        if (isActive.HasValue)
            query = query.Where(p => p.IsActive == isActive.Value);

        var plans = await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        var counts = await ActiveMemberCountsAsync();

        return plans.Select(p => MapToAdminDto(p, counts.GetValueOrDefault(p.Id))).ToList();
    }

    public async Task<AdminMembershipPlanResponseDto> GetByIdForAdminAsync(Guid id)
    {
        var plan = await _db.MembershipPlans.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (plan == null)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        var counts = await ActiveMemberCountsAsync(id);
        return MapToAdminDto(plan, counts.GetValueOrDefault(id));
    }

    public async Task<AdminMembershipPlanResponseDto> SetStatusAsync(Guid id, bool isActive)
    {
        var plan = await _db.MembershipPlans.FirstOrDefaultAsync(p => p.Id == id);
        if (plan == null)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        plan.IsActive = isActive;
        plan.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var counts = await ActiveMemberCountsAsync(id);
        return MapToAdminDto(plan, counts.GetValueOrDefault(id));
    }

    // Đếm theo NGƯỜI: một hội viên có 2 gói còn hạn (gói đang dùng + gói xếp hàng) vẫn tính 1.
    private async Task<Dictionary<Guid, int>> ActiveMemberCountsAsync(Guid? planId = null)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        var query = _db.MemberMemberships.AsNoTracking()
            .Where(m => m.Status == MembershipStatus.Active && m.EndDate >= today);

        if (planId.HasValue)
            query = query.Where(m => m.MembershipPlanId == planId.Value);

        return await query
            .GroupBy(m => m.MembershipPlanId)
            .Select(g => new { PlanId = g.Key, Count = g.Select(x => x.MemberId).Distinct().Count() })
            .ToDictionaryAsync(x => x.PlanId, x => x.Count);
    }

    private static AdminMembershipPlanResponseDto MapToAdminDto(MembershipPlan plan, int activeMembers) => new()
    {
        Id = plan.Id,
        Name = plan.Name,
        Description = plan.Description,
        Price = plan.Price,
        DurationDays = plan.DurationDays,
        PtSessionCount = plan.PtSessionCount,
        Features = plan.Features,
        IsFeatured = plan.IsFeatured,
        IsActive = plan.IsActive,
        CreatedAt = plan.CreatedAt,
        UpdatedAt = plan.UpdatedAt,
        ActiveMemberCount = activeMembers,
    };

    public async Task<MembershipPlanResponseDto> CreateAsync(CreateMembershipPlanRequestDto dto)
    {
        var plan = new MembershipPlan
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            DurationDays = dto.DurationDays,
            PtSessionCount = dto.PtSessionCount,
            Features = NormalizeFeatures(dto.Features),
            IsFeatured = dto.IsFeatured,
            IsActive = true
        };

        _db.MembershipPlans.Add(plan);
        await _db.SaveChangesAsync();
        if (plan.IsFeatured) await ClearOtherFeaturedAsync(plan.Id);
        return MapToDto(plan);
    }

    public async Task<MembershipPlanResponseDto> UpdateAsync(Guid id, UpdateMembershipPlanRequestDto dto)
    {
        var plan = await _db.MembershipPlans.FirstOrDefaultAsync(p => p.Id == id);
        if (plan == null)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        plan.Name = dto.Name;
        plan.Description = dto.Description;
        plan.Price = dto.Price;
        plan.DurationDays = dto.DurationDays;
        plan.PtSessionCount = dto.PtSessionCount;
        plan.Features = NormalizeFeatures(dto.Features);
        plan.IsFeatured = dto.IsFeatured;
        plan.IsActive = dto.IsActive;
        plan.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        if (plan.IsFeatured) await ClearOtherFeaturedAsync(plan.Id);
        return MapToDto(plan);
    }

    public async Task SoftDeleteAsync(Guid id)
    {
        var plan = await _db.MembershipPlans.FirstOrDefaultAsync(p => p.Id == id);
        if (plan == null)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        // Soft delete - không xoá row thật, vì MemberMembership cũ vẫn cần trỏ về đúng gói này
        // để hiển thị lịch sử mua hàng chính xác.
        plan.IsActive = false;
        plan.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    private static MembershipPlanResponseDto MapToDto(MembershipPlan plan)
    {
        return new MembershipPlanResponseDto
        {
            Id = plan.Id,
            Name = plan.Name,
            Description = plan.Description,
            Price = plan.Price,
            DurationDays = plan.DurationDays,
            PtSessionCount = plan.PtSessionCount,
            Features = plan.Features,
            IsFeatured = plan.IsFeatured,
            IsActive = plan.IsActive,
            CreatedAt = plan.CreatedAt,
            UpdatedAt = plan.UpdatedAt
        };
    }

    // Bỏ dòng trống, cắt khoảng trắng, loại trùng (không phân biệt hoa thường).
    private static List<string> NormalizeFeatures(IEnumerable<string>? features)
    {
        var result = (features ?? Array.Empty<string>())
            .Select(f => f?.Trim() ?? "")
            .Where(f => f.Length > 0)
            .DistinctBy(f => f, StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (result.Any(f => f.Length > 100))
            throw ApiException.BadRequest("Mỗi quyền lợi tối đa 100 ký tự");

        return result;
    }

    // Chỉ 1 gói được "Đề xuất" tại một thời điểm.
    private Task<int> ClearOtherFeaturedAsync(Guid keepId) =>
        _db.MembershipPlans
            .Where(p => p.IsFeatured && p.Id != keepId)
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.IsFeatured, false));
}

