namespace IronGyms.Api.Models;

// Giờ làm việc LẶP THEO TUẦN của PT (giờ Việt Nam). Slot trống không lưu DB mà được
// tính ra từ giờ rảnh trừ các TrainingSchedule đã có.
public class TrainerAvailability
{
    public Guid Id { get; set; }
    public Guid TrainerId { get; set; } // FK -> TrainerDetail.ProfileId

    public DayOfWeek DayOfWeek { get; set; }  // Sunday = 0 ... Saturday = 6
    public TimeOnly StartTime { get; set; }   // giờ VN, vd 06:00
    public TimeOnly EndTime { get; set; }     // vd 11:00 -> các slot 6, 7, 8, 9, 10h

    public TrainerDetail Trainer { get; set; } = null!;
}
