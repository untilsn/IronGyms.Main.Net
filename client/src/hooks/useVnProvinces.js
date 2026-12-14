import { useQuery } from "@tanstack/react-query";
import { vnProvincesApi } from "@/api/vnProvincesApi";

// Dữ liệu hành chính gần như không đổi trong phiên làm việc, nên cache vĩnh viễn trong bộ nhớ:
// danh sách tỉnh gọi đúng 1 lần, mỗi tỉnh chỉ gọi danh sách phường/xã đúng 1 lần.
// API này miễn phí và tác giả đề nghị không lạm dụng.
const STATIC_DATA = {
  staleTime: Infinity,
  gcTime: Infinity,
  retry: 1,
  refetchOnWindowFocus: false,
};

export function useProvinces() {
  return useQuery({
    queryKey: ["vn", "provinces"],
    queryFn: vnProvincesApi.getProvinces,
    ...STATIC_DATA,
  });
}

// Chỉ gọi khi đã có tỉnh được chọn (enabled), không gọi sẵn phường/xã của cả 34 tỉnh.
export function useWards(provinceCode) {
  return useQuery({
    queryKey: ["vn", "wards", provinceCode],
    queryFn: () => vnProvincesApi.getWardsByProvince(provinceCode),
    enabled: Boolean(provinceCode),
    ...STATIC_DATA,
  });
}
