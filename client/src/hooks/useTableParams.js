import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

// `defaults` phải là hằng số ở cấp module (tham chiếu ổn định).
export function useTableParams({ defaults }) {
  const [sp, setSp] = useSearchParams();

  const params = useMemo(() => {
    const out = {};
    for (const [key, def] of Object.entries(defaults)) {
      const raw = sp.get(key);
      if (raw === null) out[key] = def;
      else out[key] = typeof def === "number" ? Number(raw) || def : raw;
    }
    return out;
  }, [sp, defaults]);

  // Đổi bộ lọc/sort/pageSize thì tự về trang 1; chỉ giữ page khi patch có page.
  const setParams = useCallback(
    (patch) => {
      setSp(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            if (v === "" || v == null || v === defaults[k]) next.delete(k);
            else next.set(k, String(v));
          }
          if (!("page" in patch)) next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSp, defaults],
  );

  return [params, setParams];
}
