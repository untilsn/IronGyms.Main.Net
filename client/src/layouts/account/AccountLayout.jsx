import { Outlet } from "react-router-dom";
import AccountSidebar from "./AccountSidebar";
import AccountMobileTabs from "./AccountMobileTabs";

export default function AccountLayout() {
  return (
    <div className="wrapper py-6 lg:py-10">
      <AccountMobileTabs />

      <div className="flex gap-8">
        <AccountSidebar />
        {/* min-w-0: để bảng rộng trong trang con cuộn trong khung của nó, không đẩy vỡ layout flex */}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
