import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CreditCard, Store, Truck } from "lucide-react";

import { ordersApi } from "@/api/ordersApi";
import PayPalPayButton from "@/components/payments/PayPalPayButton";
import PayPalSandboxHint from "@/components/payments/PayPalSandboxHint";
import PayPalSdkProvider from "@/components/payments/PayPalSdkProvider";
import PaymentOption from "@/components/ui/OptionCard";
import { checkoutSchema } from "@/schemas/checkoutSchema";
import { useCart } from "@/hooks/useCart";
import { useMyProfile } from "@/hooks/useProfile";
import { useCheckout } from "@/hooks/useOrders";
import {
  paypalErrorMessage,
  usePayPalOrderPayment,
} from "@/hooks/usePayPalOrderPayment";
import { notify } from "@/utils/toast";
import { formatCurrency } from "@/utils/formatCurrency";
import { getImageUrl } from "@/utils/getImageUrl";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import Textarea from "@/components/ui/Textarea";
import VnAddressSelect from "@/components/ui/VnAddressSelect";

const fromProfile = (p) => ({
  recipientName: p?.fullName ?? "",
  recipientPhone: p?.phoneNumber ?? "",
  addressLine: p?.addressLine ?? "",
  ward: p?.ward ?? "",
  district: p?.district ?? "",
  province: p?.province ?? "",
});

function OptionCard({ active, icon: Icon, title, desc, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-1 items-start gap-3 rounded-box border p-4 text-left transition-colors",
        active
          ? "border-primary bg-primary/5"
          : "border-base-content/10 hover:border-base-content/30",
      )}
    >
      <Icon
        size={18}
        className={cn(
          "mt-0.5 shrink-0",
          active ? "text-primary" : "text-base-content/40",
        )}
      />
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-base-content/50">{desc}</span>
      </span>
    </button>
  );
}

const PAYMENT_METHODS = [
  {
    id: "Cod",
    icon: Banknote,
    title: "Tiền mặt (COD)",
    desc: "Thanh toán khi nhận hàng",
  },
  {
    id: "PayPal",
    icon: CreditCard,
    title: "PayPal",
    desc: "Thanh toán online ngay, duyệt trong cửa sổ popup của PayPal",
  },
];

const sectionTitle =
  "mb-4 font-display text-sm font-bold tracking-widest text-primary uppercase";

export default function CheckoutPage() {
  const { data: cart, isLoading } = useCart();
  const { data: profile } = useMyProfile();
  const checkout = useCheckout();
  const navigate = useNavigate();
  const { capture, refresh } = usePayPalOrderPayment();

  const [paymentMethod, setPaymentMethod] = useState("Cod");
  // PayPal: đơn được tạo NGAY khi bấm nút (trước khi popup mở) và backend đã xoá giỏ hàng. Nhớ lại đơn đó để
  // (1) capture/điều hướng đúng đơn, (2) không bị đá về /cart vì giỏ trống trong lúc popup đang mở.
  const placedOrder = useRef(null);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    getValues,
    trigger,
    formState: { errors, isSubmitted },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      ...fromProfile(null),
      fulfillmentMethod: "Pickup",
      note: "",
    },
  });

  // Điền sẵn khi profile về, keepDirtyValues để không ghi đè những gì member đã kịp gõ.
  useEffect(() => {
    if (profile) reset(fromProfile(profile), { keepDirtyValues: true });
  }, [profile, reset]);

  const method = watch("fulfillmentMethod");
  const items = cart?.items ?? [];
  const hasOutOfStock = items.some((i) => i.quantity > i.availableStock);

  if (isLoading)
    return (
      <div className="wrapper py-24 text-center text-base-content/50">
        Đang tải...
      </div>
    );
  // Giỏ trống thì không có gì để thanh toán - đưa về giỏ hàng (hiện EmptyCart).
  if (
    items.length === 0 &&
    !checkout.isPending &&
    !checkout.isSuccess &&
    !placedOrderId
  )
    return <Navigate to="/cart" replace />;

  // Chỉ COD đi qua submit của form. Với PayPal, Enter trong ô nhập không được tạo đơn - khách phải bấm nút PayPal.
  const onSubmit = (values) => {
    if (paymentMethod !== "Cod") return;
    checkout.mutate({ ...values, paymentMethod: "Cod" });
  };

  const paypal = {
    // Đồng bộ (safeParse) để popup mở ngay trong lần bấm, không bị trình duyệt chặn.
    validate: () => {
      if (hasOutOfStock) return false;
      if (checkoutSchema.safeParse(getValues()).success) return true;
      trigger(); // hiện lỗi từng ô
      notify.error("Vui lòng điền đầy đủ thông tin nhận hàng");
      return false;
    },
    createOrder: async () => {
      const result = await ordersApi.checkout({
        ...getValues(),
        paymentMethod: "PayPal",
      });
      placedOrder.current = result.data;
      setPlacedOrderId(result.data.id);
      return result.data.paypalOrderId;
    },
    onApprove: async () => {
      const order = placedOrder.current;
      await capture(order.paymentId);
      notify.success("Thanh toán PayPal thành công");
      navigate(`/orders/${order.id}/success`, { replace: true });
    },
    // Khách đóng popup: đơn vẫn được giữ, chuyển tới chi tiết đơn để thanh toán lại hoặc huỷ.
    onCancel: () => {
      const order = placedOrder.current;
      refresh();
      notify.info(
        "Bạn chưa thanh toán. Đơn hàng được giữ lại, bạn có thể thanh toán lại.",
      );
      navigate(`/dashboard/orders/${order.id}`, { replace: true });
    },
    onError: (err) => {
      const order = placedOrder.current;
      if (!order) {
        // Chưa tạo được đơn (hết hàng, PayPal lỗi...): ở lại trang để khách sửa.
        notify.error(
          paypalErrorMessage(err, "Không tạo được thanh toán PayPal"),
        );
        return;
      }
      refresh();
      notify.error(paypalErrorMessage(err, "Thanh toán PayPal chưa hoàn tất"));
      navigate(`/dashboard/orders/${order.id}`, { replace: true });
    },
  };

  return (
    <div className="wrapper py-16 md:py-24">
      <h1 className="mb-10 font-display text-4xl font-black tracking-tight uppercase md:text-5xl">
        Thanh toán
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-10 lg:grid-cols-[1fr_380px]"
      >
        <div className="space-y-10">
          <section>
            <h2 className={sectionTitle}>Hình thức nhận hàng</h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <OptionCard
                active={method === "Pickup"}
                icon={Store}
                title="Nhận tại quầy"
                desc="Gym liên hệ khi đơn sẵn sàng"
                onClick={() => setValue("fulfillmentMethod", "Pickup")}
              />
              <OptionCard
                active={method === "Delivery"}
                icon={Truck}
                title="Giao tận nơi"
                desc="Nhập địa chỉ nhận hàng"
                onClick={() => setValue("fulfillmentMethod", "Delivery")}
              />
            </div>
          </section>

          <section>
            <h2 className={sectionTitle}>Thông tin người nhận</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Họ và tên"
                register={register("recipientName")}
                error={errors.recipientName?.message}
              />
              <FormField
                label="Số điện thoại"
                register={register("recipientPhone")}
                error={errors.recipientPhone?.message}
                inputMode="tel"
                placeholder="0901234567"
              />
            </div>
          </section>

          {method === "Delivery" && (
            <section>
              <h2 className={sectionTitle}>Địa chỉ giao hàng</h2>
              <div className="space-y-4">
                <FormField
                  label="Số nhà, tên đường"
                  register={register("addressLine")}
                  error={errors.addressLine?.message}
                />
                <VnAddressSelect
                  province={watch("province")}
                  ward={watch("ward")}
                  errors={{
                    province: errors.province?.message,
                    ward: errors.ward?.message,
                  }}
                  onChange={({ province, ward }) => {
                    const opts = {
                      shouldDirty: true,
                      shouldValidate: isSubmitted,
                    };
                    setValue("province", province, opts);
                    setValue("ward", ward, opts);
                  }}
                />
              </div>
            </section>
          )}

          <section>
            <h2 className={sectionTitle}>Ghi chú</h2>
            <Textarea
              label="Ghi chú cho đơn hàng (không bắt buộc)"
              register={register("note")}
              error={errors.note?.message}
              rows={3}
            />
          </section>

          <section>
            <h2 className={sectionTitle}>Thanh toán</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((m) => (
                <PaymentOption
                  key={m.id}
                  {...m}
                  desc={
                    m.id === "Cod"
                      ? method === "Pickup"
                        ? "Thanh toán khi nhận hàng tại quầy"
                        : "Thanh toán khi nhận hàng"
                      : m.desc
                  }
                  active={paymentMethod === m.id}
                  onClick={() => setPaymentMethod(m.id)}
                />
              ))}
            </div>

            {paymentMethod === "PayPal" && (
              <div className="mt-4">
                <PayPalSandboxHint amountVnd={cart.totalPrice} />
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-box border border-base-content/10 bg-base-200 p-6">
          <h2 className={sectionTitle}>Đơn hàng của bạn</h2>

          <ul className="divide-y divide-base-content/10">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 py-3">
                <img
                  src={getImageUrl(item.productImageUrl)}
                  alt={item.productName}
                  className="size-12 shrink-0 rounded-field bg-base-300 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{item.productName}</p>
                  <p className="text-xs text-base-content/50">
                    x{item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatCurrency(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex items-center justify-between border-t border-base-content/10 py-4">
            <span className="font-display text-sm font-bold uppercase">
              Tổng cộng
            </span>
            <span className="font-display text-2xl font-black text-primary">
              {formatCurrency(cart.totalPrice)}
            </span>
          </div>

          {hasOutOfStock && (
            <p className="mb-3 text-xs text-error">
              Một số sản phẩm vượt quá tồn kho, vui lòng quay lại giỏ hàng để
              chỉnh.
            </p>
          )}

          {paymentMethod === "Cod" ? (
            <Button
              type="submit"
              fullWidth
              loading={checkout.isPending}
              disabled={hasOutOfStock}
              className="rounded-lg"
            >
              Đặt hàng
            </Button>
          ) : (
            // SDK PayPal chỉ được nạp khi khách chọn PayPal.
            <PayPalSdkProvider>
              <PayPalPayButton disabled={hasOutOfStock} {...paypal} />
            </PayPalSdkProvider>
          )}
        </aside>
      </form>
    </div>
  );
}
