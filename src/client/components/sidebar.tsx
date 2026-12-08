import { AppNav } from "@clawnify/app/client";
import { useApp } from "../context";
import type { View } from "../types";

const navItems: { view: View; path: string; label: string; icon: string }[] = [
  { view: "dashboard", path: "/", label: "Dashboard", icon: "home" },
  { view: "calendar", path: "/calendar", label: "Calendar", icon: "calendar-days" },
  { view: "appointments", path: "/appointments", label: "Appointments", icon: "clock" },
  { view: "clients", path: "/clients", label: "Clients", icon: "users" },
  { view: "staff", path: "/staff", label: "Staff", icon: "users" },
  { view: "services", path: "/services", label: "Services", icon: "sparkles" },
  { view: "products", path: "/products", label: "Products", icon: "package" },
];

export function Sidebar({ currentView }: { currentView: View }) {
  const { navigate, stats } = useApp();

  // One <AppNav>: inside Clawnify the dashboard draws this navigation, and
  // anywhere else the SDK draws it as the salon's own sidebar (styles.css
  // brings that rail to the shell spec). The dashboard is the home screen,
  // opened by the app's name.
  return <AppNav title="Salon" icon="calendar-days" active={currentView}
    groups={[{ items: navItems.map((item) => ({
      id: item.view, label: item.label, href: item.path, icon: item.icon,
      home: item.view === "dashboard",
      count: item.view === "appointments" ? stats.appointments || undefined
        : item.view === "clients" ? stats.clients || undefined
        : item.view === "products" ? stats.low_stock_products || undefined : undefined,
    })) }]}
    onNavigate={(item) => navigate(item.href || "/")} />;
}
