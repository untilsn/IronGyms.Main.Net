import { useCallback, useMemo, useRef, useState } from "react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ConfirmContext } from "@/hooks/useConfirm";

// Đặt MỘT lần ở gốc ứng dụng (App.jsx). Cả app dùng chung một hộp thoại.
export default function ConfirmProvider({ children }) {
  const [options, setOptions] = useState(null);
  const resolveRef = useRef(null);

  const confirm = useCallback((opts) => {
    // Đang có hộp thoại khác mở thì coi như đã từ chối, tránh Promise treo mãi.
    resolveRef.current?.(false);
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setOptions(opts);
    });
  }, []);

  const settle = useCallback((result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setOptions(null);
  }, []);

  const handleConfirm = useCallback(() => settle(true), [settle]);
  const handleCancel = useCallback(() => settle(false), [settle]);

  const value = useMemo(() => confirm, [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={Boolean(options)}
        {...options}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </ConfirmContext.Provider>
  );
}
