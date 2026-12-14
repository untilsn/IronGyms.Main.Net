import { ArrowUpDown, Check } from "lucide-react";
import { Dropdown } from "primereact/dropdown";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { sortOptions } from "../shopData";

// itemTemplate của Dropdown chỉ nhận đúng 1 tham số (option) - không có tham số thứ 2
// kiểu "itemOptions" như SelectButton/Listbox. Phải tự so sánh option.value với value
// hiện tại của Dropdown để biết item nào đang được chọn, không dựa vào tham số không tồn tại.
const dropdownPt = {
  root: {
    className: cn(
      fieldBaseClass,
      fieldNormalClass,
      "flex h-10 items-center p-0",
    ),
  },
  label: {
    className: "flex h-full flex-1 items-center gap-2 py-0 pr-2 pl-3.5 text-sm",
  },
  trigger: {
    className:
      "flex h-full w-9 shrink-0 items-center justify-center text-base-content/40",
  },
  panel: {
    className:
      "mt-2 overflow-hidden rounded-lg border border-base-content/10 bg-base-200 py-1 shadow-xl",
  },
  item: ({ context }) => ({
    className: cn(
      "flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-sm transition-colors",
      context.selected
        ? "bg-primary/10 font-medium text-primary"
        : "text-base-content hover:bg-base-300",
    ),
  }),
};

function SelectedValueTemplate(option) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap pl-4">
      {/* <ArrowUpDown size={14} className="shrink-0 text-base-content/40" /> */}
      <span>{option?.label ?? "Sắp xếp"}</span>
    </span>
  );
}

export default function SortDropdown({ value, onChange }) {
  // Khai báo bên trong component (không phải module-level như trước) để đóng được
  // với "value" qua closure - đây là cách duy nhất biết item nào đang chọn, vì Dropdown
  // không truyền context.selected vào itemTemplate như các component khác của PrimeReact.
  function ItemTemplate(option) {
    const selected = option.value === value;
    return (
      <div className="flex w-full items-center justify-between gap-4">
        <span>{option.label}</span>
        {selected && <Check size={14} className="shrink-0 text-primary" />}
      </div>
    );
  }

  return (
    <Dropdown
      value={value}
      onChange={(e) => onChange(e.value)}
      options={sortOptions}
      optionLabel="label"
      optionValue="value"
      valueTemplate={SelectedValueTemplate}
      itemTemplate={ItemTemplate}
      pt={dropdownPt}
    />
  );
}
