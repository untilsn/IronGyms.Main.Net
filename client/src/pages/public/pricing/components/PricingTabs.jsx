import { cn } from "@/utils/cn";

// Thanh tab chuyển giữa "Gói thường" và "Gói kèm PT".
// Chỉ hiện khi có từ 2 tab trở lên (nếu chỉ có 1 loại gói thì không cần chuyển).
export default function PricingTabs({ tabs, value, onChange }) {
  if (tabs.length < 2) return null;

  return (
    <div className="wrapper mb-10 flex justify-center">
      <div
        role="tablist"
        aria-label="Loại gói tập"
        className="inline-flex rounded-full border border-base-content/10 bg-base-200 p-1"
      >
        {tabs.map((tab) => {
          const active = tab.key === value;
          const Icon = tab.icon;

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`pricing-tab-${tab.key}`}
              aria-selected={active}
              aria-controls="pricing-panel"
              onClick={() => onChange(tab.key)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold tracking-wide uppercase transition-colors sm:px-6 sm:text-sm",
                active
                  ? "bg-primary text-primary-content"
                  : "text-base-content/60 hover:text-base-content",
              )}
            >
              {Icon && <Icon size={14} />}
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-black",
                  active
                    ? "bg-primary-content/15 text-primary-content"
                    : "bg-base-content/10 text-base-content/50",
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
