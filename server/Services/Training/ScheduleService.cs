using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace IronGyms.Api.Services;

public interface IScheduleService
{
    // ----- Member -----
    Task<List<SlotDto>> GetSlotsAsync(Guid trainerId, DateOnly from, DateOnly to);
    Task<BatchBookingResultDto> BookAsync(Guid userId, BookScheduleRequestDto dto);
    Task<List<ScheduleResponseDto>> GetMySchedulesAsync(Guid userId, DateOnly? from, DateOnly? to, ScheduleStatus? status);
    Task<List<PtQuotaDto>> GetMyQuotaAsync(Guid userId);

    // ----- Trainer: from/to BẮT BUỘC, tối đa 31 ngày (inclusive, theo ngày giờ VN) -----
    Task<List<ScheduleResponseDto>> GetTrainerSchedulesAsync(Guid userId, DateOnly? from, DateOnly? to, ScheduleStatus? status);

    // ----- Admin/Staff -----
    Task<List<ScheduleResponseDto>> GetAllAsync(Guid? memberId, Guid? trainerId, DateOnly? from, DateOnly? to, ScheduleStatus? status);

    // ----- Dùng chung theo vai trò (Member / Trainer / Staff / Admin) -----
    Task<CancelScheduleResultDto> CancelAsync(Guid userId, UserRole role, Guid scheduleId, CancelScheduleRequestDto dto);
    Task<ScheduleResponseDto> CompleteAsync(Guid userId, UserRole role, Guid scheduleId);
    Task<ScheduleResponseDto> NoShowAsync(Guid userId, UserRole role, Guid scheduleId);
}

// Đặt lịch PT. Mỗi buổi là một dòng TrainingSchedule riêng nên huỷ / vắng / trừ buổi đều theo từng buổi.
// Quy ước quota: Cancelled (huỷ sớm) hoàn buổi; Booked, Completed, LateCancelled, NoShow đều tính là ĐÃ DÙNG.
public class ScheduleService : IScheduleService
{
    private readonly AppDbContext _db;

    public ScheduleService(AppDbContext db)
    {
        _db = db;
    }

    // =================================================================== Slots

    public async Task<List<SlotDto>> GetSlotsAsync(Guid trainerId, DateOnly from, DateOnly to)
    {
        if (to < from || to.DayNumber - from.DayNumber > ScheduleRules.MaxSlotRangeDays)
            throw ApiException.BadRequest($"Khoảng ngày không hợp lệ (tối đa {ScheduleRules.MaxSlotRangeDays} ngày)");

        var trainerActive = await _db.TrainerDetails
            .AnyAsync(t => t.ProfileId == trainerId && t.Profile.User.IsActive);
        if (!trainerActive)
            throw ApiException.NotFound("Không tìm thấy huấn luyện viên");

        var rules = await _db.TrainerAvailabilities
            .AsNoTracking()
            .Where(a => a.TrainerId == trainerId)
            .ToListAsync();

        var (fromUtc, toUtc) = ToUtcRange(from, to);

        // Slot bị chiếm = buổi chưa huỷ (Cancelled, LateCancelled nhả slot).
        var taken = (await _db.TrainingSchedules
                .AsNoTracking()
                .Where(s => s.TrainerId == trainerId
                    && s.StartTime >= fromUtc && s.StartTime < toUtc
                    && s.Status != ScheduleStatus.Cancelled
                    && s.Status != ScheduleStatus.LateCancelled)
                .Select(s => s.StartTime)
                .ToListAsync())
            .ToHashSet();

        var now = DateTime.UtcNow;
        var earliest = now + ScheduleRules.MinLeadTime;
        var latest = now.AddDays(ScheduleRules.MaxDaysAhead);

        var slots = new List<SlotDto>();

        for (var day = from; day <= to; day = day.AddDays(1))
        {
            foreach (var rule in rules.Where(r => r.DayOfWeek == day.DayOfWeek))
            {
                foreach (var minute in VnTime.SlotStartMinutes(rule.StartTime, rule.EndTime))
                {
                    var start = VnTime.ToUtc(day, TimeOnly.FromTimeSpan(TimeSpan.FromMinutes(minute)));
                    slots.Add(new SlotDto
                    {
                        StartTime = start,
                        EndTime = start.AddMinutes(ScheduleRules.SlotMinutes),
                        IsAvailable = start >= earliest && start <= latest && !taken.Contains(start)
                    });
                }
            }
        }

        return slots.OrderBy(s => s.StartTime).ToList();
    }

    // ================================================================ Đặt lịch

    public async Task<BatchBookingResultDto> BookAsync(Guid userId, BookScheduleRequestDto dto)
    {
        var member = await _db.MemberDetails
            .Where(md => md.Profile.UserId == userId)
            .Select(md => new { md.ProfileId, md.Profile.User.IsActive })
            .FirstOrDefaultAsync();

        if (member == null)
            throw ApiException.Forbidden("Chỉ tài khoản Member mới thực hiện được hành động này");
        if (!member.IsActive)
            throw ApiException.Forbidden("Tài khoản đã bị khoá");

        var memberId = member.ProfileId;

        var trainerActive = await _db.TrainerDetails
            .AnyAsync(t => t.ProfileId == dto.TrainerId && t.Profile.User.IsActive);
        if (!trainerActive)
            throw ApiException.NotFound("Không tìm thấy huấn luyện viên");

        var now = DateTime.UtcNow;
        var today = VnTime.TodayLocal();

        // Một member có thể có nhiều gói PT. Mỗi buổi được trừ vào gói bao phủ ngày đó và còn buổi,
        // ưu tiên gói hết hạn sớm nhất. Chỉ gói Active mới đặt được (PendingPayment chưa kích hoạt).
        var ptMemberships = await _db.MemberMemberships
            .AsNoTracking()
            .Where(m => m.MemberId == memberId && m.PtSessionsTotal > 0
                && (m.Status == MembershipStatus.Active || m.Status == MembershipStatus.PendingPayment)
                && m.EndDate >= today)
            .OrderBy(m => m.EndDate)
            .ToListAsync();

        var memberships = ptMemberships.Where(m => m.Status == MembershipStatus.Active).ToList();

        if (memberships.Count == 0)
        {
            throw ApiException.BadRequest(ptMemberships.Count > 0
                ? "Gói tập kèm PT của bạn chưa được thanh toán/kích hoạt"
                : "Bạn cần có gói tập kèm PT còn hiệu lực để đặt lịch");
        }

        var used = await LoadUsedAsync(memberships.Select(m => m.Id).ToList());
        var remaining = memberships.ToDictionary(m => m.Id, m => m.PtSessionsTotal - used.GetValueOrDefault(m.Id));

        var rules = await _db.TrainerAvailabilities
            .AsNoTracking()
            .Where(a => a.TrainerId == dto.TrainerId)
            .ToListAsync();

        var starts = dto.Starts.Select(VnTime.AsUtc).Distinct().OrderBy(s => s).ToList();

        var createdIds = new List<Guid>();
        var failed = new List<BookingFailureDto>();

        foreach (var start in starts)
        {
            var error = ValidateSlot(start, now, rules);
            MemberMembership? membership = null;

            if (error == null)
            {
                var slotDate = DateOnly.FromDateTime(VnTime.ToLocal(start));
                var covering = memberships
                    .Where(m => slotDate >= m.StartDate && slotDate <= m.EndDate)
                    .ToList();

                if (covering.Count == 0)
                {
                    error = "Khung giờ nằm ngoài thời hạn gói tập";
                }
                else
                {
                    membership = covering.FirstOrDefault(m => remaining[m.Id] > 0);
                    if (membership == null) error = "Bạn đã dùng hết số buổi PT";
                }
            }

            if (error != null)
            {
                failed.Add(new BookingFailureDto { StartTime = start, Reason = error });
                continue;
            }

            var schedule = new TrainingSchedule
            {
                Id = Guid.NewGuid(),
                MemberId = memberId,
                TrainerId = dto.TrainerId,
                MemberMembershipId = membership!.Id,
                StartTime = start,
                EndTime = start.AddMinutes(ScheduleRules.SlotMinutes),
                Status = ScheduleStatus.Booked,
                Notes = string.IsNullOrWhiteSpace(dto.Notes) ? null : dto.Notes.Trim(),
                CreatedAt = now
            };

            _db.TrainingSchedules.Add(schedule);

            try
            {
                // Lưu từng buổi để partial unique index là lớp chống trùng thật sự,
                // kể cả khi hai người bấm cùng lúc.
                await _db.SaveChangesAsync();
                remaining[membership.Id]--;
                createdIds.Add(schedule.Id);
            }
            catch (DbUpdateException ex) when (TryGetUniqueConflict(ex, out var reason))
            {
                _db.Entry(schedule).State = EntityState.Detached;
                failed.Add(new BookingFailureDto { StartTime = start, Reason = reason });
            }
        }

        var created = createdIds.Count == 0
            ? new List<ScheduleResponseDto>()
            : (await QueryWithNames()
                    .Where(s => createdIds.Contains(s.Id))
                    .OrderBy(s => s.StartTime)
                    .ToListAsync())
                .Select(MapToDto)
                .ToList();

        return new BatchBookingResultDto { Created = created, Failed = failed };
    }

    private static string? ValidateSlot(DateTime start, DateTime now, List<TrainerAvailability> rules)
    {
        if (start.Ticks % TimeSpan.TicksPerMinute != 0)
            return "Giờ bắt đầu không hợp lệ";
        if (start < now + ScheduleRules.MinLeadTime)
            return $"Cần đặt trước ít nhất {ScheduleRules.MinLeadTime.TotalHours:0} giờ";
        if (start > now.AddDays(ScheduleRules.MaxDaysAhead))
            return $"Chỉ được đặt trước tối đa {ScheduleRules.MaxDaysAhead} ngày";
        if (!VnTime.IsInAvailability(start, rules))
            return "Huấn luyện viên không làm việc vào khung giờ này";

        return null;
    }

    // Nhận diện vi phạm unique index của PostgreSQL (SQLSTATE 23505) qua tên constraint để biết
    // slot của PT bị chiếm hay chính member đã có buổi khác cùng giờ. Lỗi khác (vd khoá ngoại)
    // không bị nuốt mà ném tiếp.
    private static bool TryGetUniqueConflict(DbUpdateException ex, out string reason)
    {
        reason = string.Empty;

        if (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } pg)
        {
            reason = pg.ConstraintName == ScheduleConstraints.MemberSlotIndex
                ? "Bạn đã có buổi PT khác vào giờ này"
                : "Khung giờ này vừa được đặt, vui lòng chọn giờ khác";
            return true;
        }

        return false;
    }

    // ================================================================== Truy vấn

    public async Task<List<ScheduleResponseDto>> GetMySchedulesAsync(
        Guid userId, DateOnly? from, DateOnly? to, ScheduleStatus? status)
    {
        var memberId = await ResolveProfileIdAsync(userId, "Chỉ tài khoản Member mới thực hiện được hành động này");
        return await QueryAsync(memberId, null, from, to, status);
    }

    public async Task<List<ScheduleResponseDto>> GetTrainerSchedulesAsync(
        Guid userId, DateOnly? from, DateOnly? to, ScheduleStatus? status)
    {
        if (from == null || to == null)
            throw ApiException.BadRequest("Cần truyền cả from và to (yyyy-MM-dd)");
        if (to < from)
            throw ApiException.BadRequest("to phải lớn hơn hoặc bằng from");
        if (to.Value.DayNumber - from.Value.DayNumber + 1 > ScheduleRules.MaxScheduleRangeDays)
            throw ApiException.BadRequest($"Chỉ được xem tối đa {ScheduleRules.MaxScheduleRangeDays} ngày mỗi lần");

        var trainerId = await _db.TrainerDetails
            .Where(t => t.Profile.UserId == userId)
            .Select(t => (Guid?)t.ProfileId)
            .FirstOrDefaultAsync();

        if (trainerId == null)
            throw ApiException.Forbidden("Chỉ tài khoản Trainer mới thực hiện được hành động này");

        return await QueryAsync(null, trainerId, from, to, status);
    }

    public Task<List<ScheduleResponseDto>> GetAllAsync(
        Guid? memberId, Guid? trainerId, DateOnly? from, DateOnly? to, ScheduleStatus? status)
        => QueryAsync(memberId, trainerId, from, to, status);

    public async Task<List<PtQuotaDto>> GetMyQuotaAsync(Guid userId)
    {
        var memberId = await ResolveProfileIdAsync(userId, "Chỉ tài khoản Member mới thực hiện được hành động này");
        var today = VnTime.TodayLocal();

        var memberships = await _db.MemberMemberships
            .AsNoTracking()
            .Include(m => m.MembershipPlan)
            .Where(m => m.MemberId == memberId
                && m.Status == MembershipStatus.Active
                && m.PtSessionsTotal > 0
                && m.EndDate >= today)
            .OrderBy(m => m.EndDate)
            .ToListAsync();

        var used = await LoadUsedAsync(memberships.Select(m => m.Id).ToList());

        return memberships.Select(m =>
        {
            var u = used.GetValueOrDefault(m.Id);
            return new PtQuotaDto
            {
                MemberMembershipId = m.Id,
                MembershipPlanName = m.MembershipPlan.Name,
                StartDate = m.StartDate,
                EndDate = m.EndDate,
                Total = m.PtSessionsTotal,
                Used = u,
                Remaining = Math.Max(0, m.PtSessionsTotal - u)
            };
        }).ToList();
    }

    private async Task<List<ScheduleResponseDto>> QueryAsync(
        Guid? memberId, Guid? trainerId, DateOnly? from, DateOnly? to, ScheduleStatus? status)
    {
        var query = QueryWithNames();

        if (memberId.HasValue) query = query.Where(s => s.MemberId == memberId.Value);
        if (trainerId.HasValue) query = query.Where(s => s.TrainerId == trainerId.Value);
        if (status.HasValue) query = query.Where(s => s.Status == status.Value);

        // from/to là ngày giờ VN, cả hai đầu đều inclusive.
        if (from.HasValue)
        {
            var fromUtc = VnTime.ToUtc(from.Value, TimeOnly.MinValue);
            query = query.Where(s => s.StartTime >= fromUtc);
        }

        if (to.HasValue)
        {
            var toUtc = VnTime.ToUtc(to.Value.AddDays(1), TimeOnly.MinValue);
            query = query.Where(s => s.StartTime < toUtc);
        }

        var items = await query.OrderBy(s => s.StartTime).ToListAsync();
        return items.Select(MapToDto).ToList();
    }

    // ============================================================ Huỷ / hoàn thành

    public async Task<CancelScheduleResultDto> CancelAsync(
        Guid userId, UserRole role, Guid scheduleId, CancelScheduleRequestDto dto)
    {
        var schedule = await LoadAsync(scheduleId);
        var isStaff = role is UserRole.Admin or UserRole.Staff;

        await EnsureAccessAsync(schedule, userId, role);

        if (schedule.Status != ScheduleStatus.Booked)
            throw ApiException.BadRequest("Lịch hẹn này không thể huỷ");

        var now = DateTime.UtcNow;

        // Member / PT không huỷ được buổi đã bắt đầu. Staff/Admin được phép để xử lý ngoại lệ.
        if (!isStaff && schedule.StartTime <= now)
            throw ApiException.BadRequest("Buổi tập đã bắt đầu, không thể huỷ");

        bool refund;
        if (isStaff && dto.Refund.HasValue)
            refund = dto.Refund.Value;                                   // nhân viên ép hoàn / không hoàn
        else if (role == UserRole.Trainer)
            refund = true;                                               // PT huỷ thì member không bị mất buổi
        else
            refund = schedule.StartTime - now >= ScheduleRules.FreeCancelWindow;

        schedule.Status = refund ? ScheduleStatus.Cancelled : ScheduleStatus.LateCancelled;
        schedule.CancelReason = string.IsNullOrWhiteSpace(dto.Reason) ? null : dto.Reason.Trim();
        schedule.UpdatedAt = now;
        await _db.SaveChangesAsync();

        return new CancelScheduleResultDto { Refunded = refund, Schedule = MapToDto(schedule) };
    }

    // Chỉ khi buổi đang Booked VÀ đã tới giờ bắt đầu.
    public async Task<ScheduleResponseDto> CompleteAsync(Guid userId, UserRole role, Guid scheduleId)
    {
        var schedule = await LoadForMarkingAsync(scheduleId, userId, role);

        if (DateTime.UtcNow < schedule.StartTime)
            throw ApiException.BadRequest("Buổi tập chưa tới giờ bắt đầu nên chưa thể đánh dấu hoàn thành");

        schedule.Status = ScheduleStatus.Completed;
        schedule.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return MapToDto(schedule);
    }

    // Chỉ sau giờ bắt đầu NoShowGracePeriod (15 phút). Member MẤT buổi (NoShow vẫn tính là đã dùng).
    public async Task<ScheduleResponseDto> NoShowAsync(Guid userId, UserRole role, Guid scheduleId)
    {
        var schedule = await LoadForMarkingAsync(scheduleId, userId, role);

        if (DateTime.UtcNow < schedule.StartTime + ScheduleRules.NoShowGracePeriod)
        {
            throw ApiException.BadRequest(
                $"Chỉ được đánh dấu vắng mặt sau giờ bắt đầu {ScheduleRules.NoShowGracePeriod.TotalMinutes:0} phút");
        }

        schedule.Status = ScheduleStatus.NoShow;
        schedule.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return MapToDto(schedule);
    }

    // PT chỉ đánh dấu buổi CỦA MÌNH, Staff/Admin đánh dấu được mọi buổi. Buổi phải đang Booked.
    private async Task<TrainingSchedule> LoadForMarkingAsync(Guid scheduleId, Guid userId, UserRole role)
    {
        var schedule = await LoadAsync(scheduleId);

        if (role == UserRole.Member)
            throw ApiException.Forbidden("Bạn không có quyền thực hiện hành động này");

        await EnsureAccessAsync(schedule, userId, role);

        if (schedule.Status != ScheduleStatus.Booked)
            throw ApiException.BadRequest("Chỉ đánh dấu được buổi đang ở trạng thái Booked");

        return schedule;
    }

    // ==================================================================== Helpers

    private IQueryable<TrainingSchedule> QueryWithNames()
        => _db.TrainingSchedules
            .AsNoTracking()
            .Include(s => s.Member).ThenInclude(m => m.Profile)
            .Include(s => s.Trainer).ThenInclude(t => t.Profile);

    private async Task<TrainingSchedule> LoadAsync(Guid scheduleId)
    {
        var schedule = await _db.TrainingSchedules
            .Include(s => s.Member).ThenInclude(m => m.Profile)
            .Include(s => s.Trainer).ThenInclude(t => t.Profile)
            .FirstOrDefaultAsync(s => s.Id == scheduleId);

        if (schedule == null)
            throw ApiException.NotFound("Không tìm thấy lịch hẹn");

        return schedule;
    }

    // Lịch của người khác trả 404 thay vì 403 để không lộ việc lịch đó có tồn tại
    // (cùng quy ước PaymentService.GetMyMembershipPaymentsAsync).
    private async Task EnsureAccessAsync(TrainingSchedule schedule, Guid userId, UserRole role)
    {
        if (role is UserRole.Admin or UserRole.Staff) return;

        var profileId = await _db.Profiles
            .Where(p => p.UserId == userId)
            .Select(p => (Guid?)p.Id)
            .FirstOrDefaultAsync();

        var isOwner = role switch
        {
            UserRole.Member => profileId != null && schedule.MemberId == profileId,
            UserRole.Trainer => profileId != null && schedule.TrainerId == profileId,
            _ => false
        };

        if (!isOwner)
            throw ApiException.NotFound("Không tìm thấy lịch hẹn");
    }

    private async Task<Guid> ResolveProfileIdAsync(Guid userId, string forbiddenMessage)
    {
        var profileId = await _db.Profiles
            .Where(p => p.UserId == userId)
            .Select(p => (Guid?)p.Id)
            .FirstOrDefaultAsync();

        if (profileId == null)
            throw ApiException.Forbidden(forbiddenMessage);

        return profileId.Value;
    }

    // Số buổi đã dùng theo từng gói = số buổi có Status != Cancelled.
    private async Task<Dictionary<Guid, int>> LoadUsedAsync(List<Guid> membershipIds)
    {
        if (membershipIds.Count == 0) return new Dictionary<Guid, int>();

        return await _db.TrainingSchedules
            .AsNoTracking()
            .Where(s => membershipIds.Contains(s.MemberMembershipId) && s.Status != ScheduleStatus.Cancelled)
            .GroupBy(s => s.MemberMembershipId)
            .Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count);
    }

    // from/to là ngày giờ VN, cả hai đầu inclusive -> [fromUtc, toUtc).
    private static (DateTime FromUtc, DateTime ToUtc) ToUtcRange(DateOnly from, DateOnly to)
        => (VnTime.ToUtc(from, TimeOnly.MinValue), VnTime.ToUtc(to.AddDays(1), TimeOnly.MinValue));

    private static ScheduleResponseDto MapToDto(TrainingSchedule s) => new()
    {
        Id = s.Id,
        MemberId = s.MemberId,
        MemberName = s.Member.Profile.FullName,
        TrainerId = s.TrainerId,
        TrainerName = s.Trainer.Profile.FullName,
        MemberMembershipId = s.MemberMembershipId,
        StartTime = s.StartTime,
        EndTime = s.EndTime,
        Status = s.Status,
        Notes = s.Notes,
        CancelReason = s.CancelReason,
        CreatedAt = s.CreatedAt
    };
}
