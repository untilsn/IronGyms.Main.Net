import { useMemo } from "react";
import Select from "@/components/ui/Select";
import FormField from "@/components/ui/FormField";
import { cn } from "@/utils/cn";
import { useProvinces, useWards } from "@/hooks/useVnProvinces";

// Giá trị đã lưu (vd hồ sơ cũ) có thể không còn trong danh sách mới do sáp nhập.
// Vẫn thêm nó vào options để hiển thị đúng thứ người dùng đã lưu, không tự xoá dữ liệu của họ.
function withCurrent(options, name) {
  if (!name || options.some((o) => o.name === name)) return options;
  return [
    { code: `saved:${name}`, name, searchKey: name.toLowerCase() },
    ...options,
  ];
}

// Dự phòng khi API ngoài chết: cho nhập tay để không chặn checkout/lưu hồ sơ.
function ManualFallback({ province, ward, onChange, errors }) {
  return (
    <div>
      <p className="mb-3 text-xs text-warning">
        Không tải được danh sách địa giới hành chính, bạn có thể nhập tay.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Tỉnh/Thành phố"
          value={province}
          onChange={(e) => onChange({ province: e.target.value, ward })}
          error={errors.province}
        />
        <FormField
          label="Phường/Xã"
          value={ward}
          onChange={(e) => onChange({ province, ward: e.target.value })}
          error={errors.ward}
        />
      </div>
    </div>
  );
}

export default function VnAddressSelect({
  province = "",
  ward = "",
  onChange,
  errors = {},
  disabled = false,
  className,
}) {
  const {
    data: provinces,
    isLoading: loadingProvinces,
    isError: provincesFailed,
  } = useProvinces();

  // Khớp theo tên để chọn sẵn tỉnh đã lưu, rồi mới biết mã tỉnh để tải phường/xã.
  const provinceCode = provinces?.find((p) => p.name === province)?.code;
  const {
    data: wards,
    isFetching: loadingWards,
    isError: wardsFailed,
  } = useWards(provinceCode);

  const provinceOptions = useMemo(
    () => withCurrent(provinces ?? [], province),
    [provinces, province],
  );
  const wardOptions = useMemo(
    () => withCurrent(wards ?? [], ward),
    [wards, ward],
  );

  if (provincesFailed && !provinces) {
    return (
      <ManualFallback
        province={province}
        ward={ward}
        onChange={onChange}
        errors={errors}
      />
    );
  }

  const filterProps = {
    filter: true,
    filterBy: "name,searchKey", // gõ có dấu hoặc không dấu đều tìm được
    emptyFilterMessage: "Không tìm thấy kết quả",
    optionLabel: "name",
    optionValue: "name",
  };

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      <Select
        {...filterProps}
        label="Tỉnh/Thành phố"
        value={province || null}
        options={provinceOptions}
        placeholder={loadingProvinces ? "Đang tải..." : "Chọn tỉnh/thành phố"}
        filterPlaceholder="Tìm tỉnh/thành phố"
        disabled={disabled || loadingProvinces}
        error={errors.province}
        onChange={(e) => {
          if (e.value === province) return; // chọn lại đúng tỉnh cũ thì giữ nguyên phường/xã
          onChange({ province: e.value ?? "", ward: "" }); // đổi tỉnh thì phải chọn lại phường/xã
        }}
      />

      <Select
        {...filterProps}
        label="Phường/Xã"
        value={ward || null}
        options={wardOptions}
        placeholder={
          !province
            ? "Chọn tỉnh/thành phố trước"
            : loadingWards
              ? "Đang tải..."
              : "Chọn phường/xã"
        }
        filterPlaceholder="Tìm phường/xã"
        disabled={disabled || !province || loadingWards}
        error={
          errors.ward ??
          (wardsFailed
            ? "Không tải được danh sách phường/xã, vui lòng thử lại sau"
            : undefined)
        }
        onChange={(e) => onChange({ province, ward: e.value ?? "" })}
      />
    </div>
  );
}
