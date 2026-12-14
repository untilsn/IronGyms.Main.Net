import axios from "axios";

// Instance axios RIÊNG, không dùng axiosClient: đây là API công khai của bên thứ 3,
// không được gắn Bearer token của hệ thống, không gửi cookie, không đi qua interceptor refresh.
const http = axios.create({
  baseURL: "https://provinces.open-api.vn/api/v2",
  timeout: 10_000,
});

const PROVINCES_PATH = "/p/";
const provincePath = (code) => `/p/${code}`;

const removeDiacritics = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

// searchKey: bản không dấu để ô tìm kiếm gõ "ha noi" vẫn ra "Thành phố Hà Nội".
// Sắp xếp một lần ở đây để mọi nơi dùng dữ liệu đều nhận danh sách đã có thứ tự.
const prepare = (list) =>
  list
    .map((item) => ({ ...item, searchKey: removeDiacritics(item.name) }))
    .sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }));

export const vnProvincesApi = {
  getProvinces: () => http.get(PROVINCES_PATH).then((res) => prepare(res.data)),

  // depth=2 trả kèm phường/xã của tỉnh đó (v2 chỉ có 2 cấp). Không gọi depth lớn hơn.
  getWardsByProvince: (provinceCode) =>
    http
      .get(provincePath(provinceCode), { params: { depth: 2 } })
      .then((res) => prepare(res.data.wards ?? [])),
};
