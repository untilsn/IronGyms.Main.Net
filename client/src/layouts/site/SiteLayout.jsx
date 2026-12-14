import { Outlet } from "react-router-dom";
import SiteNavbar from "./SiteNavbar";
import SiteFooter from "./SiteFooter";

export default function SiteLayout() {
  return (
    <div className="bg-base-100 min-h-screen">
      <SiteNavbar />
      <main className="pb-24 md:pb-10">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
