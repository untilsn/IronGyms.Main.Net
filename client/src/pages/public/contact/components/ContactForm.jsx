import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";

import { notify } from "@/utils/toast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Textarea from "@/components/ui/Textarea";
import { inquiryTypes } from "../contactData";

const contactSchema = z.object({
  fullname: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.string().min(1, "Vui lòng nhập email").email("Email không hợp lệ"),
  message: z.string().min(1, "Vui lòng nhập nội dung"),
});

// Label kiểu editorial (chữ hoa, tracking rộng, màu primary) dùng riêng cho
// trang Contact - khác với label mặc định gọn nhẹ của FormField ở Login/Register.
const editorialLabelClass =
  "mb-2 block text-xs font-bold tracking-widest text-primary uppercase";

export default function ContactForm() {
  const [inquiryType, setInquiryType] = useState(inquiryTypes[0]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema) });

  // Chưa có API contact ở backend - tạm giả lập gửi thành công để hoàn thiện UI trước.
  const submitMutation = useMutation({
    mutationFn: (values) => Promise.resolve(values),
    onSuccess: () => {
      notify.success("Đã gửi yêu cầu, chúng tôi sẽ liên hệ sớm nhất!");
      reset();
    },
    onError: (error) =>
      notify.apiError(error, "Gửi yêu cầu thất bại, thử lại sau"),
  });

  const onSubmit = (values) =>
    submitMutation.mutate({ ...values, inquiryType });

  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-8 md:p-12">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            label="Họ và tên"
            labelClassName={editorialLabelClass}
            register={register("fullname")}
            error={errors.fullname?.message}
            placeholder="Nguyễn Văn A"
          />

          <FormField
            label="Email"
            labelClassName={editorialLabelClass}
            register={register("email")}
            error={errors.email?.message}
            type="email"
            placeholder="ban@email.com"
          />
        </div>

        <div>
          <p className={editorialLabelClass}>Loại yêu cầu</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {inquiryTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setInquiryType(type)}
                className={cn(
                  "rounded-full px-6 py-2 text-xs font-bold tracking-widest uppercase transition-colors",
                  inquiryType === type
                    ? "bg-primary text-primary-content"
                    : "bg-base-300 text-base-content/60 hover:bg-base-content/10",
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="Nội dung"
          labelClassName={editorialLabelClass}
          register={register("message")}
          error={errors.message?.message}
          placeholder="Chia sẻ mục tiêu của bạn..."
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitMutation.isPending}
          className="rounded-lg text-lg"
        >
          Gửi yêu cầu
        </Button>
      </form>
    </section>
  );
}
