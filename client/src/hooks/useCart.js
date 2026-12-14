import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/api/cartApi";
import { notify } from "@/utils/toast";

const CART_KEY = ["cart"];

// enabled: false cho Trainer - giỏ hàng chỉ dành cho Member, gọi sẽ bị 403.
export function useCart({ enabled = true } = {}) {
  return useQuery({ queryKey: CART_KEY, queryFn: cartApi.getCart, enabled });
}

// Dùng chung logic invalidate cho mọi mutation của giỏ hàng - mỗi thao tác xong đều
// phải nạp lại "cart" để đồng bộ đúng dữ liệu thật từ server (giá, tồn kho có thể đổi).
function useCartMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      queryClient.setQueryData(CART_KEY, result.data);
    },
    onError: (error) => notify.apiError(error, "Có lỗi xảy ra với giỏ hàng"),
  });
}

export function useAddCartItem() {
  const mutation = useCartMutation(({ productId, quantity }) =>
    cartApi.addItem({ productId, quantity }),
  );
  return {
    ...mutation,
    mutate: (payload, options) =>
      mutation.mutate(payload, {
        ...options,
        onSuccess: (result, ...rest) => {
          notify.success("Đã thêm vào giỏ hàng");
          options?.onSuccess?.(result, ...rest);
        },
      }),
  };
}

export function useUpdateCartItemQuantity() {
  return useCartMutation(({ productId, quantity }) =>
    cartApi.updateQuantity(productId, quantity),
  );
}

export function useRemoveCartItem() {
  const mutation = useCartMutation((productId) =>
    cartApi.removeItem(productId),
  );
  return {
    ...mutation,
    mutate: (productId, options) =>
      mutation.mutate(productId, {
        ...options,
        onSuccess: (result, ...rest) => {
          notify.success("Đã xoá sản phẩm khỏi giỏ hàng");
          options?.onSuccess?.(result, ...rest);
        },
      }),
  };
}

export function useClearCart() {
  const mutation = useCartMutation(() => cartApi.clearCart());
  return {
    ...mutation,
    mutate: (payload, options) =>
      mutation.mutate(payload, {
        ...options,
        onSuccess: (result, ...rest) => {
          notify.success("Đã xoá toàn bộ giỏ hàng");
          options?.onSuccess?.(result, ...rest);
        },
      }),
  };
}
