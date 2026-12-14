import { Check, Search } from "lucide-react";
import { cn } from "@/utils/cn";

const METHOD_CLASS = {
  GET: "bg-info/15 text-info",
  POST: "bg-success/15 text-success",
  PUT: "bg-warning/15 text-warning",
  DELETE: "bg-error/15 text-error",
};

// Độ rộng thanh xám của ô bảng khung - cố định theo vị trí để mỗi lần render ra giống nhau.
const barWidth = (row, col) => 38 + ((row * 7 + col * 13) % 47);

function GhostToolbar({ filters }) {
  return (
    <div className="mb-4 flex flex-wrap gap-3">
      {filters.map((label, index) => (
        <div
          key={label}
          className="flex items-center gap-2 rounded-field border border-dashed border-base-content/15 px-3 py-2 text-xs text-base-content/35"
        >
          {index === 0 && <Search size={13} />}
          {label}
        </div>
      ))}
    </div>
  );
}

function GhostTable({ columns, rows = 6 }) {
  const template = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[36rem]">
        <div
          style={template}
          className="grid gap-4 border-b border-base-content/10 pb-3"
        >
          {columns.map((name) => (
            <span
              key={name}
              className="text-[11px] font-bold tracking-widest text-base-content/40 uppercase"
            >
              {name}
            </span>
          ))}
        </div>

        {Array.from({ length: rows }, (_, row) => (
          <div
            key={row}
            style={template}
            className="grid gap-4 border-b border-base-content/5 py-3.5 last:border-b-0"
          >
            {columns.map((name, col) => (
              <span
                key={name}
                style={{ width: `${barWidth(row, col)}%` }}
                className="h-2.5 rounded-full bg-base-300 motion-safe:animate-pulse"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SideCard({ title, children }) {
  return (
    <section className="rounded-box border border-base-content/10 bg-base-200">
      <h2 className="border-b border-base-content/10 px-5 py-3 font-display text-xs font-bold tracking-widest uppercase">
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </section>
  );
}

// Trang khung cho các mục chưa triển khai: cho thấy bố cục dự kiến (thanh lọc + bảng với đúng tên cột),
// các tính năng sẽ làm và API backend sẽ dùng - để khi làm thật chỉ việc thay thế phần này.
export default function AdminPlaceholder({
  filters = [],
  columns = [],
  features = [],
  endpoints = [],
  endpointsNote = "Chưa có API tương ứng ở backend.",
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section
        aria-label="Bố cục dự kiến"
        className="min-w-0 rounded-box border border-base-content/10 bg-base-200"
      >
        <div className="flex items-center justify-between gap-3 border-b border-base-content/10 px-5 py-3">
          <h2 className="font-display text-xs font-bold tracking-widest uppercase">
            Bố cục dự kiến
          </h2>
          <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-[11px] font-semibold text-warning">
            Chưa triển khai
          </span>
        </div>

        {/* Chỉ là hình minh hoạ bố cục nên ẩn với trình đọc màn hình */}
        <div aria-hidden="true" className="p-5">
          {filters.length > 0 && <GhostToolbar filters={filters} />}
          {columns.length > 0 && <GhostTable columns={columns} />}
        </div>
      </section>

      <div className="min-w-0 space-y-6">
        <SideCard title="Sẽ có trên trang này">
          <ul className="space-y-3">
            {features.map((feature) => (
              <li key={feature} className="flex gap-3 text-sm text-base-content/70">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-base-content/20 text-base-content/40">
                  <Check size={10} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </SideCard>

        <SideCard title="API sử dụng">
          {endpoints.length > 0 ? (
            <ul className="space-y-2.5">
              {endpoints.map(({ method, path }) => (
                <li key={`${method}${path}`} className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-px w-14 shrink-0 rounded px-1.5 py-0.5 text-center font-mono text-[10px] font-bold",
                      METHOD_CLASS[method],
                    )}
                  >
                    {method}
                  </span>
                  <code className="min-w-0 font-mono text-xs break-all text-base-content/70">
                    {path}
                  </code>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-base-content/50">{endpointsNote}</p>
          )}
        </SideCard>
      </div>
    </div>
  );
}
