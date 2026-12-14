import { createContext, useContext } from "react";

export const ConfirmContext = createContext(null);

// const confirm = useConfirm();
// if (await confirm({ title: "Huỷ đơn hàng?", description: "...", variant: "danger" })) { ... }
// Trả Promise<boolean>: true khi bấm xác nhận; false khi bấm Huỷ bỏ, nhấn Esc hoặc bấm ra ngoài.
export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error("useConfirm phải được dùng bên trong <ConfirmProvider>");
  }
  return confirm;
}
