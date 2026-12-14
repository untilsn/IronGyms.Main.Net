import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
} from "lucide-react";
import { useMemo } from "react";
import Checkbox from "@/components/ui/Checkbox";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import NativeSelect from "./NativeSelect";

// function Checkbox({ indeterminate = false, checked, ...rest }) {
//   const ref = useRef(null);
//   useEffect(() => {
//     if (ref.current) ref.current.indeterminate = !checked && indeterminate;
//   }, [checked, indeterminate]);
//   return (
//     <input
//       ref={ref}
//       type="checkbox"
//       checked={checked}
//       className="checkbox checkbox-sm checkbox-primary"
//       {...rest}
//     />
//   );
// }

const selectColumn = {
  id: "select",
  size: 48,
  enableSorting: false,
  header: ({ table }) => (
    <Checkbox
      aria-label="Chọn tất cả"
      checked={table.getIsAllRowsSelected()}
      indeterminate={table.getIsSomeRowsSelected()}
      onChange={table.getToggleAllRowsSelectedHandler()}
    />
  ),
  cell: ({ row }) => (
    <Checkbox
      aria-label="Chọn dòng"
      checked={row.getIsSelected()}
      onChange={row.getToggleSelectedHandler()}
    />
  ),
};

const iconBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md outline-none transition-colors hover:bg-base-200 focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-40";

// Bảng phân trang + sắp xếp phía server. `columns` nên là hằng số module;
// handler của từng trang truyền qua `meta` (đọc bằng table.options.meta trong cell).
export default function DataTable({
  columns,
  data,
  getRowId,
  meta,
  loading = false,
  fetching = false,
  emptyText = "Không có dữ liệu",
  selectable = false,
  rowSelection = {},
  onRowSelectionChange,
  sorting = [],
  onSortingChange,
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}) {
  const allColumns = useMemo(
    () => (selectable ? [selectColumn, ...columns] : columns),
    [selectable, columns],
  );

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    meta,
    state: { rowSelection, sorting },
    manualPagination: true,
    manualSorting: true,
    enableSortingRemoval: false,
    enableRowSelection: selectable,
    onRowSelectionChange,
    onSortingChange,
    getCoreRowModel: getCoreRowModel(),
  });

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalCount);

  return (
    <div className="overflow-hidden rounded-box border border-base-content/10">
      <div
        className={cn(
          "overflow-x-auto transition-opacity",
          fetching && !loading && "opacity-60",
        )}
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-base-200 text-xs text-base-content/60 uppercase">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      style={header.id === "select" ? { width: 48 } : undefined}
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : undefined
                      }
                      className="px-4 py-3 font-semibold whitespace-nowrap"
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 uppercase hover:text-base-content",
                            sorted && "text-primary",
                          )}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {sorted === "asc" ? (
                            <ArrowUp size={12} />
                          ) : sorted === "desc" ? (
                            <ArrowDown size={12} />
                          ) : (
                            <ChevronsUpDown size={12} className="opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-base-content/10">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={allColumns.length} className="px-4 py-3">
                    <div className="h-8 animate-pulse rounded bg-base-200" />
                  </td>
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={allColumns.length}
                  className="px-4 py-16 text-center text-base-content/50"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    "transition-colors hover:bg-base-200/50",
                    row.getIsSelected() && "bg-primary/5",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-base-content/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-base-content/60">
          <span>
            {from}–{to} / {totalCount}
          </span>
          <NativeSelect
            aria-label="Số dòng mỗi trang"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            selectClassName="w-auto py-1.5"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n} / trang
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Trang đầu"
            className={iconBtn}
            disabled={page <= 1}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="Trang trước"
            className={iconBtn}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span className="px-2 text-base-content/70">
            Trang {page} / {totalPages}
          </span>
          <button
            type="button"
            aria-label="Trang sau"
            className={iconBtn}
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            aria-label="Trang cuối"
            className={iconBtn}
            disabled={page >= totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            <ChevronsRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
