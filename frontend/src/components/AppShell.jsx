
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("decordesk-token");

    if (pathname === "/login") {
      if (token) {
        router.replace("/");
      } else {
        setChecking(false);
      }
      return;
    }

    if (!token) {
      router.replace("/login");
      return;
    }

    setAuthenticated(true);
    setChecking(false);
  }, [pathname, router]);

  if (checking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F7F5EF",
          color: "#263B32",
        }}
      >
        Loading DecorDesk...
      </div>
    );
  }

  if (pathname === "/login") {
    return <>{children}</>;
  }

  if (!authenticated) return null;

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-content">
        <Topbar />
        {children}
      </div>
    </div>
  );
}
