import { create } from "zustand";
import { persist } from "zustand/middleware";

// Trạng thái giao diện riêng của khu quản trị (không dính tới dữ liệu nghiệp vụ).
export const useAdminUiStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: "irongyms-admin-ui",
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    },
  ),
);
