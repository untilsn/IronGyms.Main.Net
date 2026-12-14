import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
} from "lucide-react";

import Dropdown from "@/components/ui/Dropdown";
import { cn } from "@/utils/cn";

const OPTIONS = [
  { type: "xlsx", label: "Excel (.xlsx)", icon: FileSpreadsheet },
  { type: "csv", label: "CSV (.csv)", icon: FileText },
  { type: "pdf", label: "PDF (.pdf)", icon: FileText },
];

export default function ExportMenu({
  onExport,
  loading = false,
  disabled = false,
  selectedCount = 0,
}) {
  return (
    <Dropdown
      className="w-48"
      trigger={({ props, open }) => (
        <button
          type="button"
          {...props}
          disabled={disabled || loading}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-base-content/15 px-3 py-2 text-sm font-medium outline-none transition-colors hover:bg-base-200 focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50",
            open && "bg-base-200",
          )}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Download size={16} />
          )}
          {selectedCount > 0 ? `Xuất ${selectedCount} dòng` : "Xuất dữ liệu"}
          <ChevronDown size={14} />
        </button>
      )}
    >
      {({ close }) =>
        OPTIONS.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              onExport(type);
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-field px-3 py-2 text-sm outline-none transition-colors hover:bg-base-300 focus-visible:bg-base-300"
          >
            <Icon size={16} />
            {label}
          </button>
        ))
      }
    </Dropdown>
  );
}
