
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Palette,
  Armchair,
  ClipboardList,
  ClipboardCheck,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  HelpCircle,
  LogOut,
  Sparkles,
} from "lucide-react";

const mainMenu = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Design Studio", href: "/design-studio", icon: Palette },
  { name: "Materials", href: "/materials", icon: Armchair },
  { name: "Tasks", href: "/tasks", icon: ClipboardList },
  { name: "Approvals", href: "/approvals", icon: ClipboardCheck },
];

const businessMenu = [
  {
    name: "Budget & Expenses",
    href: "/budget",
    icon: Wallet,
  },
  {
    name: "Reports & Analytics",
    href: "/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("decordesk-token");
    localStorage.removeItem("decordesk-admin");

    router.replace("/login");
    router.refresh();
  };

  const renderMenu = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      const active =
        item.href === "/"
          ? pathname === "/"
          : pathname === item.href ||
            pathname.startsWith(item.href + "/");

      return (
        <Link
          key={item.name}
          href={item.href}
          className={`sidebar-link ${active ? "active" : ""}`}
        >
          <Icon size={19} strokeWidth={1.8} />
          <span>{item.name}</span>
        </Link>
      );
    });

  return (
    <aside className="sidebar">

      {/* BRAND */}
      <Link
        href="/"
        className="sidebar-brand"
        aria-label="DecorDesk Dashboard"
        style={{
          textDecoration: "none",
          color: "inherit",
          cursor: "pointer",
        }}
      >
        <div className="brand-icon">
          <Sparkles size={22} />
        </div>

        <div>
          <h2>DecorDesk</h2>
          <span>DESIGN MANAGEMENT</span>
        </div>
      </Link>

      {/* ADMIN WORKSPACE */}
      <div className="workspace-card">
        <div className="workspace-avatar">D</div>

        <div className="workspace-info">
          <strong>Design Studio</strong>
          <span>Admin Workspace</span>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="sidebar-navigation">
        <span className="nav-label">WORKSPACE</span>

        {renderMenu(mainMenu)}

        <span className="nav-label business-label">
          BUSINESS
        </span>

        {renderMenu(businessMenu)}
      </nav>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <Link href="/settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </Link>

        <Link href="/help" className="sidebar-link">
          <HelpCircle size={19} />
          <span>Help & Support</span>
        </Link>

        <div className="sidebar-user">
          <div className="user-avatar">A</div>

          <div className="user-details">
            <strong>Studio Admin</strong>
            <span>Administrator</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            style={{
              background: "transparent",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "8px",
              borderRadius: "8px",
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
