
"use client";

import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
} from "lucide-react";

const pageNames = {
  "/": "Dashboard",
  "/projects": "Projects",
  "/clients": "Clients",
  "/design-studio": "Design Studio",
  "/materials": "Materials",
  "/tasks": "Tasks",
  "/approvals": "Approvals",
  "/budget": "Budget & Expenses",
  "/reports": "Reports & Analytics",
};

export default function Topbar() {
  const pathname = usePathname();

  const currentPage =
    pageNames[pathname] || "DecorDesk";

  return (
    <header className="topbar">

      <div className="topbar-heading">
        <div className="breadcrumb">
          Workspace <span>/</span> {currentPage}
        </div>

        <h1>{currentPage}</h1>
        <p>Manage your interior design studio efficiently.</p>
      </div>

      <div className="topbar-actions">

        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search projects, clients..."
          />
          <span className="search-shortcut">⌘ K</span>
        </div>

        <button
          className="notification-btn"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-profile">
          <div className="topbar-avatar">A</div>

          <div className="topbar-user-info">
            <strong>Studio Admin</strong>
            <span>Administrator</span>
          </div>

          <ChevronDown size={16} />
        </div>

      </div>
    </header>
  );
}
