import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/api/productsApi";
import { productCategoriesApi } from "@/api/productCategoriesApi";

export function useProducts(query, options = {}) {
  return useQuery({
    queryKey: ["products", query],
    queryFn: () => productsApi.getAll(query),
    placeholderData: (prev) => prev,
    enabled: options.enabled ?? true,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: ["products", id],
    queryFn: () => productsApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useProductReviews(productId, params) {
  return useQuery({
    queryKey: ["products", productId, "reviews", params],
    queryFn: () => productsApi.getReviews(productId, params),
    placeholderData: (prev) => prev,
    enabled: Boolean(productId),
  });
}

export function useAddProductReview(productId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => productsApi.addReview(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products", productId, "reviews"],
      });
      queryClient.invalidateQueries({ queryKey: ["products", productId] });
    },
  });
}

export function useProductCategories() {
  return useQuery({
    queryKey: ["product-categories"],
    queryFn: productCategoriesApi.getAll,
    staleTime: 5 * 60_000,
  });
}
