import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";

// Muốn reset từ ngoài thì đổi `key` của component.
export default function SearchInput({
  value = "",
  onSearch,
  placeholder = "Tìm kiếm...",
  delay = 400,
  className,
}) {
  const [text, setText] = useState(value);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const commit = (v, wait) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(v.trim()), wait);
  };

  return (
    <div className={cn("relative", className)}>
      <Search
        size={16}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base-content/40"
      />
      <input
        type="text"
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => {
          setText(e.target.value);
          commit(e.target.value, delay);
        }}
        className={cn(fieldBaseClass, fieldNormalClass, "pr-9 pl-9")}
      />
      {text && (
        <button
          type="button"
          aria-label="Xoá từ khoá"
          onClick={() => {
            setText("");
            commit("", 0);
          }}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-base-content/50 hover:bg-base-200"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
