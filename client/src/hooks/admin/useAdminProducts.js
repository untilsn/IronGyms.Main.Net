import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  adminProductCategoriesApi,
  adminProductsApi,
} from "@/api/admin/productsApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "products"];
const CATEGORY_KEY = ["admin", "product-categories"];

export function useAdminProducts(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminProductsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminProductSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: adminProductsApi.summary,
  });
}

export function useAdminProduct(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminProductsApi.getById(id),
    enabled: Boolean(id),
  });
}

// Danh mục ít nên lấy hết một lần (cả danh mục đã ẩn), dùng cho bộ lọc, form và trang danh mục.
export function useAdminProductCategories() {
  return useQuery({
    queryKey: CATEGORY_KEY,
    queryFn: adminProductCategoriesApi.list,
    staleTime: 60_000,
  });
}

export function useAdminProductCategory(id) {
  return useQuery({
    queryKey: [...CATEGORY_KEY, "detail", id],
    queryFn: () => adminProductCategoriesApi.getById(id),
    enabled: Boolean(id),
  });
}

// Thành công: nạp lại mọi dữ liệu admin liên quan, và cả cửa hàng công khai (Shop, chi tiết sản phẩm).
function useInvalidateShop() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: KEY });
    queryClient.invalidateQueries({ queryKey: CATEGORY_KEY }); // productCount đổi theo sản phẩm
    queryClient.invalidateQueries({ queryKey: ["products"] });
    queryClient.invalidateQueries({ queryKey: ["product-categories"] });
  };
}

function useProductMutation(mutationFn, errorMessage) {
  const invalidate = useInvalidateShop();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      invalidate();
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useCreateProduct = () =>
  useProductMutation(adminProductsApi.create, "Thêm sản phẩm thất bại");

export const useUpdateProduct = () =>
  useProductMutation(
    ({ id, formData }) => adminProductsApi.update(id, formData),
    "Cập nhật sản phẩm thất bại",
  );

export const useSetProductStatus = () =>
  useProductMutation(
    ({ id, isActive }) => adminProductsApi.setStatus(id, isActive),
    "Đổi trạng thái sản phẩm thất bại",
  );

export const useCreateProductCategory = () =>
  useProductMutation(
    adminProductCategoriesApi.create,
    "Thêm danh mục thất bại",
  );

export const useUpdateProductCategory = () =>
  useProductMutation(
    ({ id, payload }) => adminProductCategoriesApi.update(id, payload),
    "Cập nhật danh mục thất bại",
  );
