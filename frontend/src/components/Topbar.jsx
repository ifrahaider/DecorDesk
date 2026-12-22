"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  LayoutDashboard,
  FolderKanban,
  Users,
  Package,
  X,
} from "lucide-react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const CLIENTS_API = "http://localhost:5000/api/clients";
const MATERIALS_API = "http://localhost:5000/api/materials";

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
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const currentPage = pageNames[pathname] || "DecorDesk";

  // Load data for global search and notifications
  useEffect(() => {
    async function loadHeaderData() {
      try {
        const [projectsResponse, clientsResponse, materialsResponse] =
          await Promise.all([
            fetch(PROJECTS_API, { cache: "no-store" }),
            fetch(CLIENTS_API, { cache: "no-store" }),
            fetch(MATERIALS_API, { cache: "no-store" }),
          ]);

        if (projectsResponse.ok) {
          const data = await projectsResponse.json();
          setProjects(Array.isArray(data) ? data : []);
        }

        if (clientsResponse.ok) {
          const data = await clientsResponse.json();
          setClients(Array.isArray(data) ? data : []);
        }

        if (materialsResponse.ok) {
          const data = await materialsResponse.json();
          setMaterials(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Topbar data loading error:", error);
      }
    }

    loadHeaderData();
  }, []);

  // Global search results
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    const results = [
      ...projects.map((project) => ({
        id: project.id,
        title: project.name,
        subtitle: `Project · ${project.client || "No client"}`,
        href: "/projects",
        type: "Project",
        icon: FolderKanban,
      })),

      ...clients.map((client) => ({
        id: client.id,
        title: client.name,
        subtitle: `Client · ${client.email || ""}`,
        href: "/clients",
        type: "Client",
        icon: Users,
      })),

      ...materials.map((material) => ({
        id: material.id,
        title: material.name,
        subtitle: `Material · ${material.category || ""}`,
        href: "/materials",
        type: "Material",
        icon: Package,
      })),
    ];

    return results
      .filter(
        (item) =>
          (item.title || "").toLowerCase().includes(query) ||
          (item.subtitle || "").toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [search, projects, clients, materials]);

  // Projects under review become notifications
  const notifications = projects.filter(
    (project) =>
      (project.status || "").toLowerCase() === "under review"
  );

  function openSearchResult(href) {
    router.push(href);
    setSearch("");
    setShowSearchResults(false);
  }

  function goToDashboard() {
    router.push("/");
    setShowProfile(false);
  }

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

        {/* Global Search */}
        <div
          className="search-box"
          style={{ position: "relative" }}
        >
          <Search size={18} />

          <input
            type="text"
            placeholder="Search projects, clients..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowSearchResults(true);
              setShowNotifications(false);
              setShowProfile(false);
            }}
            onFocus={() => {
              if (search.trim()) setShowSearchResults(true);
            }}
          />

          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setShowSearchResults(false);
              }}
              aria-label="Clear search"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <span className="search-shortcut">⌘ K</span>
          )}

          {showSearchResults && search.trim() && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 12px)",
                right: 0,
                width: "320px",
                maxWidth: "85vw",
                background: "#ffffff",
                border: "1px solid #e7e7e2",
                borderRadius: "12px",
                boxShadow: "0 12px 35px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "10px",
                maxHeight: "350px",
                overflowY: "auto",
              }}
            >
              <p
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#85877f",
                  padding: "7px 9px",
                  textTransform: "uppercase",
                }}
              >
                Search Results
              </p>

              {searchResults.length > 0 ? (
                searchResults.map((result, index) => {
                  const ResultIcon = result.icon;

                  return (
                    <button
                      type="button"
                      key={`${result.type}-${result.id || index}`}
                      onClick={() => openSearchResult(result.href)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "11px",
                        width: "100%",
                        padding: "11px 9px",
                        border: "none",
                        borderRadius: "8px",
                        background: "transparent",
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#f5f6f1";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <ResultIcon size={18} color="#53664f" />

                      <span style={{ flex: 1, minWidth: 0 }}>
                        <strong
                          style={{
                            display: "block",
                            fontSize: "13px",
                            color: "#30352e",
                          }}
                        >
                          {result.title}
                        </strong>

                        <small
                          style={{
                            display: "block",
                            fontSize: "11px",
                            color: "#85877f",
                            marginTop: "3px",
                          }}
                        >
                          {result.subtitle}
                        </small>
                      </span>
                    </button>
                  );
                })
              ) : (
                <p
                  style={{
                    padding: "15px 9px",
                    fontSize: "13px",
                    color: "#85877f",
                  }}
                >
                  No matching results found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="notification-btn"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowSearchResults(false);
            }}
          >
            <Bell size={19} />

            {notifications.length > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 12px)",
                right: 0,
                width: "300px",
                maxWidth: "85vw",
                background: "#ffffff",
                border: "1px solid #e7e7e2",
                borderRadius: "12px",
                boxShadow: "0 12px 35px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "15px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <strong style={{ color: "#30352e", fontSize: "14px" }}>
                  Notifications
                </strong>

                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <X size={17} />
                </button>
              </div>

              {notifications.length > 0 ? (
                notifications.map((project) => (
                  <button
                    type="button"
                    key={project.id}
                    onClick={() => {
                      router.push("/projects");
                      setShowNotifications(false);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "12px 9px",
                      marginBottom: "6px",
                      border: "none",
                      borderRadius: "8px",
                      background: "#f7f7f3",
                      cursor: "pointer",
                    }}
                  >
                    <strong
                      style={{
                        display: "block",
                        fontSize: "13px",
                        color: "#30352e",
                      }}
                    >
                      Project awaiting review
                    </strong>

                    <span
                      style={{
                        display: "block",
                        fontSize: "12px",
                        color: "#77796f",
                        marginTop: "4px",
                      }}
                    >
                      {project.name}
                    </span>
                  </button>
                ))
              ) : (
                <p
                  style={{
                    fontSize: "13px",
                    color: "#85877f",
                    padding: "12px 3px",
                  }}
                >
                  You're all caught up! No pending project reviews.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="topbar-profile"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowSearchResults(false);
            }}
            aria-label="Admin profile menu"
            aria-expanded={showProfile}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              font: "inherit",
              color: "inherit",
            }}
          >
            <div className="topbar-avatar">A</div>

            <div className="topbar-user-info">
              <strong>Studio Admin</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 12px)",
                right: 0,
                width: "220px",
                background: "#ffffff",
                border: "1px solid #e7e7e2",
                borderRadius: "12px",
                boxShadow: "0 12px 35px rgba(0,0,0,0.12)",
                zIndex: 1000,
                padding: "12px",
              }}
            >
              <div
                style={{
                  padding: "8px 9px 13px",
                  borderBottom: "1px solid #eeeeea",
                  marginBottom: "7px",
                }}
              >
                <strong
                  style={{
                    display: "block",
                    fontSize: "13px",
                    color: "#30352e",
                  }}
                >
                  Studio Admin
                </strong>

                <span
                  style={{
                    fontSize: "11px",
                    color: "#85877f",
                  }}
                >
                  Administrator
                </span>
              </div>

              <button
                type="button"
                onClick={goToDashboard}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                  padding: "11px 9px",
                  border: "none",
                  borderRadius: "8px",
                  background: "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  fontSize: "13px",
                  color: "#30352e",
                }}
              >
                <LayoutDashboard size={17} />
                Go to Dashboard
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "11px 9px",
                  fontSize: "12px",
                  color: "#85877f",
                }}
              >
                <User size={17} />
                Admin account
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
