using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<MemberDetail> MemberDetails => Set<MemberDetail>();
    public DbSet<TrainerDetail> TrainerDetails => Set<TrainerDetail>();
    public DbSet<StaffDetail> StaffDetails => Set<StaffDetail>();

    public DbSet<MembershipPlan> MembershipPlans => Set<MembershipPlan>();
    public DbSet<MemberMembership> MemberMemberships => Set<MemberMembership>();
    public DbSet<CheckIn> CheckIns => Set<CheckIn>();

    public DbSet<TrainerAvailability> TrainerAvailabilities => Set<TrainerAvailability>();
    public DbSet<TrainingSchedule> TrainingSchedules => Set<TrainingSchedule>();

    public DbSet<ProductCategory> ProductCategories => Set<ProductCategory>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductReview> ProductReviews => Set<ProductReview>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ---------- User ----------
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.GoogleId).IsUnique().HasFilter("\"GoogleId\" IS NOT NULL");

            e.HasOne(u => u.Profile)
                .WithOne(p => p.User)
                .HasForeignKey<Profile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- RefreshToken ----------
        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- Profile + shared-primary-key Details ----------
        modelBuilder.Entity<MemberDetail>(e =>
        {
            e.HasKey(d => d.ProfileId);
            e.HasOne(d => d.Profile)
                .WithOne(p => p.MemberDetail)
                .HasForeignKey<MemberDetail>(d => d.ProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            // Máy quét tra hội viên theo QrToken -> cần index; unique để một mã không bao giờ trỏ tới hai người.
            e.HasIndex(d => d.QrToken)
                .IsUnique()
                .HasFilter("\"QrToken\" IS NOT NULL");
        });

        modelBuilder.Entity<TrainerDetail>(e =>
        {
            e.HasKey(d => d.ProfileId);
            e.HasOne(d => d.Profile)
                .WithOne(p => p.TrainerDetail)
                .HasForeignKey<TrainerDetail>(d => d.ProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<StaffDetail>(e =>
        {
            e.HasKey(d => d.ProfileId);
            e.HasOne(d => d.Profile)
                .WithOne(p => p.StaffDetail)
                .HasForeignKey<StaffDetail>(d => d.ProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- MemberMembership ----------
        modelBuilder.Entity<MemberMembership>(e =>
        {
            e.HasOne(m => m.Member)
                .WithMany(md => md.Memberships)
                .HasForeignKey(m => m.MemberId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(m => m.MembershipPlan)
                .WithMany(p => p.MemberMemberships)
                .HasForeignKey(m => m.MembershipPlanId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- CheckIn ----------
        modelBuilder.Entity<CheckIn>(e =>
        {
            e.HasOne(c => c.Member)
                .WithMany(md => md.CheckIns)
                .HasForeignKey(c => c.MemberId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(c => c.Staff)
                .WithMany(sd => sd.ManualCheckIns)
                .HasForeignKey(c => c.StaffId)
                .OnDelete(DeleteBehavior.SetNull);

            e.HasOne(c => c.MemberMembership)
                .WithMany()
                .HasForeignKey(c => c.MemberMembershipId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasIndex(c => c.CheckedInAt);                        // lịch sử theo ngày
            e.HasIndex(c => new { c.MemberId, c.CheckedInAt });    // kiểm tra quét trùng
        });

        // ---------- Lịch PT ----------
        modelBuilder.Entity<TrainerAvailability>(e =>
        {
            e.HasOne(a => a.Trainer)
                .WithMany(t => t.Availabilities)
                .HasForeignKey(a => a.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TrainingSchedule>(e =>
        {
            e.HasOne(b => b.Member)
                .WithMany(md => md.TrainingSchedules)
                .HasForeignKey(b => b.MemberId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(b => b.Trainer)
                .WithMany(t => t.TrainingSchedules)
                .HasForeignKey(b => b.TrainerId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(b => b.MemberMembership)
                .WithMany(m => m.TrainingSchedules)
                .HasForeignKey(b => b.MemberMembershipId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasIndex(b => b.MemberMembershipId);
            e.Property(b => b.Notes).HasMaxLength(500);
            e.Property(b => b.CancelReason).HasMaxLength(500);

            // Chống đặt trùng ở tầng DB - lớp bảo vệ thật, vì kiểm tra trong code vẫn có race condition
            // khi hai người bấm cùng lúc. Status lưu dạng int: 2 = Cancelled, 3 = LateCancelled (nhả slot).
            // Nếu sau này cấu hình HasConversion<string>() cho Status thì đổi filter thành
            // NOT IN ('Cancelled','LateCancelled').
            e.HasIndex(b => new { b.TrainerId, b.StartTime })
                .IsUnique()
                .HasDatabaseName(ScheduleConstraints.TrainerSlotIndex)
                .HasFilter("\"Status\" NOT IN (2, 3)");

            // Một hội viên không đặt 2 PT cùng giờ.
            e.HasIndex(b => new { b.MemberId, b.StartTime })
                .IsUnique()
                .HasDatabaseName(ScheduleConstraints.MemberSlotIndex)
                .HasFilter("\"Status\" NOT IN (2, 3)");
        });

        // ---------- Shop ----------
        modelBuilder.Entity<Product>(e =>
        {
            e.HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        });
        modelBuilder.Entity<ProductReview>(e =>
        {
            e.HasOne(r => r.Product)
                .WithMany(p => p.Reviews)
                .HasForeignKey(r => r.ProductId)
                .OnDelete(DeleteBehavior.Cascade); // xoá sản phẩm thì xoá luôn review của nó

            e.HasOne(r => r.User)
                .WithMany() // User không cần ngược lại danh sách review của mình, nên không thêm collection bên User
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict); // không cho xoá User nếu còn review, tránh mất dữ liệu đánh giá
        });
        modelBuilder.Entity<Cart>(e =>
        {
            e.HasIndex(c => c.MemberId).IsUnique();
            e.HasOne(c => c.Member)
                .WithOne(md => md.Cart)
                .HasForeignKey<Cart>(c => c.MemberId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CartItem>(e =>
        {
            e.HasIndex(ci => new { ci.CartId, ci.ProductId }).IsUnique();
            e.HasOne(ci => ci.Cart).WithMany(c => c.Items).HasForeignKey(ci => ci.CartId);
            e.HasOne(ci => ci.Product).WithMany(p => p.CartItems).HasForeignKey(ci => ci.ProductId);
        });

        modelBuilder.Entity<Order>(e =>
        {
            e.HasIndex(o => o.OrderCode).IsUnique();
            e.HasOne(o => o.Member)
                .WithMany(md => md.Orders)
                .HasForeignKey(o => o.MemberId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<OrderItem>(e =>
        {
            e.HasOne(oi => oi.Order).WithMany(o => o.Items).HasForeignKey(oi => oi.OrderId);
            e.HasOne(oi => oi.Product).WithMany(p => p.OrderItems).HasForeignKey(oi => oi.ProductId);
        });

        // ---------- Payment (dùng chung Membership/Order) ----------
        modelBuilder.Entity<Payment>(e =>
        {
            e.HasOne(p => p.MemberMembership)
                .WithMany(m => m.Payments)
                .HasForeignKey(p => p.MemberMembershipId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(p => p.Order)
                .WithMany(o => o.Payments)
                .HasForeignKey(p => p.OrderId)
                .OnDelete(DeleteBehavior.Restrict);

            e.ToTable(t => t.HasCheckConstraint(
                "CK_Payment_ExactlyOneTarget",
                "(\"MemberMembershipId\" IS NOT NULL AND \"OrderId\" IS NULL) OR " +
                "(\"MemberMembershipId\" IS NULL AND \"OrderId\" IS NOT NULL)"));
        });
    }
}